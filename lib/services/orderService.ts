import { allocate, planRelease, totalAvailable, type Allocation } from "@/lib/domain/allocation";
import { BusinessRuleError, InsufficientStockError, NotFoundError } from "@/lib/domain/errors";
import {
  assertEditable,
  assertTransition,
  canTransition,
  normalizeOrderLines,
  orderTotal,
  type OrderStatus,
} from "@/lib/domain/order";
import * as customerRepo from "@/lib/repositories/customerRepository";
import { db, runInTransaction, type Executor } from "@/lib/repositories/executor";
import * as orderRepo from "@/lib/repositories/orderRepository";
import * as productRepo from "@/lib/repositories/productRepository";
import * as stockRepo from "@/lib/repositories/stockRepository";
import { orderSchema, parse } from "./validation";

/*
 * Životní cyklus objednávky a zásob (Rozhodnutí 2 v README):
 *
 *   přijetí (NEW)    -> zboží se REZERVUJE   (stock_levels.reserved += n)
 *   zaplacení (PAID) -> beze změny zásob
 *   expedice         -> zboží se VYDÁ        (quantity -= n, reserved -= n, pohyb ISSUE)
 *   zrušení          -> rezervace se UVOLNÍ  (reserved -= n)
 *
 * „Dost zásob“ tedy znamená volné zásoby = fyzický stav minus rezervace.
 */

function productLabel(p: { code: string; name: string }) {
  return `${p.name} (${p.code})`;
}

async function reserve(tx: Executor, orderItemId: number, productId: number, allocations: Allocation[]) {
  for (const a of allocations) {
    await orderRepo.changeAllocation(tx, orderItemId, a.warehouseId, a.quantity);
    await stockRepo.changeStock(tx, productId, a.warehouseId, { reserved: a.quantity });
  }
}

/** Založí objednávku a rezervuje zboží. Když na cokoli nejsou zásoby, odmítne celou objednávku. */
export async function createOrder(input: unknown): Promise<number> {
  const data = parse(orderSchema, input);
  const lines = normalizeOrderLines(data.lines);

  return runInTransaction(async (tx) => {
    if (!(await customerRepo.findCustomerById(tx, data.customerId))) {
      throw new NotFoundError("Zákazník");
    }
    const products = await productRepo.findProductsByIds(tx, lines.map((l) => l.productId));
    const productById = new Map(products.map((p) => [p.id, p]));
    for (const line of lines) {
      const p = productById.get(line.productId);
      if (!p) throw new NotFoundError(`Produkt #${line.productId}`);
      if (!p.active) throw new BusinessRuleError(`Produkt ${productLabel(p)} se už neprodává.`);
    }

    // Zamknout zásoby všech produktů objednávky – od teď je nikdo jiný nezmění.
    const locked = await stockRepo.lockStockForProducts(tx, lines.map((l) => l.productId));

    // Nejdřív spočítat rozdělení pro všechny položky; když něco chybí, odmítnout celé.
    const plan = lines.map((line) => {
      const stocks = locked.filter((s) => s.productId === line.productId);
      return { line, stocks, allocations: allocate(line.quantity, stocks) };
    });
    const shortages = plan.filter((p) => p.allocations === null);
    if (shortages.length > 0) {
      const errors = shortages.map(
        (s) =>
          new InsufficientStockError(
            productLabel(productById.get(s.line.productId)!),
            s.line.quantity,
            totalAvailable(s.stocks),
          ),
      );
      if (errors.length === 1) throw errors[0];
      throw new BusinessRuleError(
        "Objednávka byla odmítnuta, chybí zásoby: " + errors.map((e) => e.message).join(" "),
      );
    }

    const order = await orderRepo.insertOrder(tx, { customerId: data.customerId, note: data.note });
    for (const { line, allocations } of plan) {
      const product = productById.get(line.productId)!;
      const item = await orderRepo.insertOrderItem(tx, {
        orderId: order.id,
        productId: line.productId,
        quantity: line.quantity,
        unitPrice: product.salePrice, // cena se zkopíruje, pozdější změna ceníku ji nezmění
      });
      await reserve(tx, item.id, line.productId, allocations!);
    }
    return order.id;
  });
}

export async function markPaid(orderId: number): Promise<void> {
  await runInTransaction(async (tx) => {
    const order = await orderRepo.lockOrder(tx, orderId);
    if (!order) throw new NotFoundError("Objednávka");
    assertTransition(order.status, "PAID");
    await orderRepo.setOrderStatus(tx, orderId, "PAID");
  });
}

/** Expedice: rezervované zboží fyzicky odejde ze skladů, každý výdej se zapíše do knihy pohybů. */
export async function shipOrder(orderId: number): Promise<void> {
  await runInTransaction(async (tx) => {
    const order = await orderRepo.lockOrder(tx, orderId);
    if (!order) throw new NotFoundError("Objednávka");
    assertTransition(order.status, "SHIPPED");

    const items = await orderRepo.itemsWithAllocations(tx, orderId);
    await stockRepo.lockStockForProducts(tx, items.map((i) => i.productId).sort((a, b) => a - b));
    for (const item of items) {
      for (const a of item.allocations) {
        const after = await stockRepo.changeStock(tx, item.productId, a.warehouseId, {
          quantity: -a.quantity,
          reserved: -a.quantity,
        });
        await stockRepo.insertMovement(tx, {
          productId: item.productId,
          warehouseId: a.warehouseId,
          type: "ISSUE",
          quantityChange: -a.quantity,
          balanceAfter: after.quantity,
          orderId,
          note: `Expedice objednávky #${orderId}`,
        });
      }
    }
    await orderRepo.setOrderStatus(tx, orderId, "SHIPPED");
  });
}

/** Zrušení: uvolní rezervace. Objednávka i její položky zůstávají dohledatelné. */
export async function cancelOrder(orderId: number): Promise<void> {
  await runInTransaction(async (tx) => {
    const order = await orderRepo.lockOrder(tx, orderId);
    if (!order) throw new NotFoundError("Objednávka");
    assertTransition(order.status, "CANCELLED");

    const items = await orderRepo.itemsWithAllocations(tx, orderId);
    await stockRepo.lockStockForProducts(tx, items.map((i) => i.productId).sort((a, b) => a - b));
    for (const item of items) {
      for (const a of item.allocations) {
        await stockRepo.changeStock(tx, item.productId, a.warehouseId, { reserved: -a.quantity });
      }
    }
    await orderRepo.setOrderStatus(tx, orderId, "CANCELLED");
  });
}

/**
 * Změna množství položky před expedicí (i po zaplacení – Rozhodnutí 5).
 * Navýšení musí projít kontrolou zásob, snížení uvolní rezervaci. Nula položku odebere.
 * Cena položky zůstává ta, za kterou byla objednána.
 */
export async function changeItemQuantity(orderId: number, itemId: number, newQuantity: number) {
  if (!Number.isInteger(newQuantity) || newQuantity < 0) {
    throw new BusinessRuleError("Množství musí být nezáporné celé číslo.");
  }
  await runInTransaction(async (tx) => {
    const order = await orderRepo.lockOrder(tx, orderId);
    if (!order) throw new NotFoundError("Objednávka");
    assertEditable(order.status);

    const items = await orderRepo.itemsWithAllocations(tx, orderId);
    const item = items.find((i) => i.id === itemId);
    if (!item) throw new NotFoundError("Položka objednávky");
    if (newQuantity === item.quantity) return;
    if (newQuantity === 0 && items.length === 1) {
      throw new BusinessRuleError(
        "Objednávka musí mít alespoň jednu položku. Pokud zákazník nechce nic, zrušte celou objednávku.",
      );
    }

    const locked = await stockRepo.lockStockForProducts(tx, [item.productId]);
    if (newQuantity > item.quantity) {
      const extra = newQuantity - item.quantity;
      const allocations = allocate(extra, locked);
      if (!allocations) {
        throw new InsufficientStockError(productLabel({ code: item.productCode, name: item.productName }), extra, totalAvailable(locked));
      }
      await reserve(tx, item.id, item.productId, allocations);
      await orderRepo.updateItemQuantity(tx, item.id, newQuantity);
    } else {
      const release = planRelease(item.allocations, item.quantity - newQuantity);
      for (const r of release) {
        await stockRepo.changeStock(tx, item.productId, r.warehouseId, { reserved: -r.quantity });
        await orderRepo.changeAllocation(tx, item.id, r.warehouseId, -r.quantity);
      }
      if (newQuantity === 0) await orderRepo.deleteItem(tx, item.id);
      else await orderRepo.updateItemQuantity(tx, item.id, newQuantity);
    }
  });
}

/** Přidání produktu do rozpracované objednávky (za aktuální prodejní cenu). */
export async function addItem(orderId: number, productId: number, quantity: number) {
  const lines = normalizeOrderLines([{ productId, quantity }]);
  await runInTransaction(async (tx) => {
    const order = await orderRepo.lockOrder(tx, orderId);
    if (!order) throw new NotFoundError("Objednávka");
    assertEditable(order.status);
    const existing = (await orderRepo.itemsWithAllocations(tx, orderId)).find(
      (i) => i.productId === productId,
    );
    if (existing) {
      throw new BusinessRuleError("Produkt už v objednávce je – upravte množství u jeho položky.");
    }
    const product = await productRepo.findProductById(tx, productId);
    if (!product) throw new NotFoundError("Produkt");
    if (!product.active) throw new BusinessRuleError(`Produkt ${productLabel(product)} se už neprodává.`);

    const locked = await stockRepo.lockStockForProducts(tx, [productId]);
    const allocations = allocate(lines[0].quantity, locked);
    if (!allocations) {
      throw new InsufficientStockError(productLabel(product), quantity, totalAvailable(locked));
    }
    const item = await orderRepo.insertOrderItem(tx, {
      orderId,
      productId,
      quantity,
      unitPrice: product.salePrice,
    });
    await reserve(tx, item.id, productId, allocations);
  });
}

export function listOrders(filter: { status?: OrderStatus; customerId?: number } = {}) {
  return orderRepo.listOrders(db(), filter);
}

export async function getOrderDetail(orderId: number) {
  const exec = db();
  const order = await orderRepo.findOrderById(exec, orderId);
  if (!order) throw new NotFoundError("Objednávka");
  const [customer, items, movements] = await Promise.all([
    customerRepo.findCustomerById(exec, order.customerId),
    orderRepo.itemsWithAllocations(exec, orderId),
    stockRepo.listMovements(exec, { orderId }),
  ]);
  return {
    order,
    customer: customer!,
    items,
    movements,
    total: orderTotal(items),
    actions: {
      canPay: canTransition(order.status, "PAID"),
      canShip: canTransition(order.status, "SHIPPED"),
      canCancel: canTransition(order.status, "CANCELLED"),
      canEdit: order.status === "NEW" || order.status === "PAID",
    },
  };
}
