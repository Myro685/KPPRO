import { randomUUID } from "node:crypto";
import { NotFoundError } from "@/lib/domain/errors";
import { assertTransfer, inventoryDifference, stockHealth, type MovementType } from "@/lib/domain/stock";
import { db, runInTransaction, type Executor } from "@/lib/repositories/executor";
import * as productRepo from "@/lib/repositories/productRepository";
import * as stockRepo from "@/lib/repositories/stockRepository";
import * as warehouseRepo from "@/lib/repositories/warehouseRepository";
import { inventorySchema, parse, receiptSchema, transferSchema } from "./validation";

/*
 * Všechny změny fyzického stavu zásob jdou přes tuto službu (a přes expedici objednávky).
 * Každá změna = jeden zápis do knihy pohybů, ve stejné transakci jako změna stavu.
 */

async function lockExisting(tx: Executor, productId: number, warehouseId: number) {
  if (!(await productRepo.findProductById(tx, productId))) throw new NotFoundError("Produkt");
  if (!(await warehouseRepo.findWarehouseById(tx, warehouseId))) throw new NotFoundError("Sklad");
  await stockRepo.ensureStockRows(tx, productId, [warehouseId]);
  const stock = await stockRepo.lockStock(tx, productId, warehouseId);
  if (!stock) throw new NotFoundError("Stav zásoby");
  return stock;
}

/** Příjem zboží na sklad (např. dodávka od výrobce). */
export async function receiveStock(input: unknown) {
  const data = parse(receiptSchema, input);
  await runInTransaction(async (tx) => {
    await lockExisting(tx, data.productId, data.warehouseId);
    const after = await stockRepo.changeStock(tx, data.productId, data.warehouseId, {
      quantity: data.quantity,
    });
    await stockRepo.insertMovement(tx, {
      productId: data.productId,
      warehouseId: data.warehouseId,
      type: "RECEIPT",
      quantityChange: data.quantity,
      balanceAfter: after.quantity,
      note: data.note,
    });
  });
}

/** Přesun mezi sklady – dva pohyby (odchod a příchod) se společným transfer_id. */
export async function transferStock(input: unknown) {
  const data = parse(transferSchema, input);
  await runInTransaction(async (tx) => {
    if (!(await warehouseRepo.findWarehouseById(tx, data.toWarehouseId))) throw new NotFoundError("Cílový sklad");
    await stockRepo.ensureStockRows(tx, data.productId, [data.toWarehouseId]);
    const source = await lockExisting(tx, data.productId, data.fromWarehouseId);
    assertTransfer(data.fromWarehouseId, data.toWarehouseId, data.quantity, source);

    const transferId = randomUUID();
    const out = await stockRepo.changeStock(tx, data.productId, data.fromWarehouseId, {
      quantity: -data.quantity,
    });
    await stockRepo.insertMovement(tx, {
      productId: data.productId,
      warehouseId: data.fromWarehouseId,
      type: "TRANSFER_OUT",
      quantityChange: -data.quantity,
      balanceAfter: out.quantity,
      transferId,
      note: data.note,
    });
    const into = await stockRepo.changeStock(tx, data.productId, data.toWarehouseId, {
      quantity: data.quantity,
    });
    await stockRepo.insertMovement(tx, {
      productId: data.productId,
      warehouseId: data.toWarehouseId,
      type: "TRANSFER_IN",
      quantityChange: data.quantity,
      balanceAfter: into.quantity,
      transferId,
      note: data.note,
    });
  });
}

/**
 * Inventura: zapíše skutečně napočítaný stav. Rozdíl proti evidenci se uloží jako pohyb
 * typu INVENTORY, takže je vidět, kolik kusů chybělo nebo přebývalo. Vrací zjištěný rozdíl.
 */
export async function recordInventory(input: unknown): Promise<number> {
  const data = parse(inventorySchema, input);
  return runInTransaction(async (tx) => {
    const stock = await lockExisting(tx, data.productId, data.warehouseId);
    const difference = inventoryDifference(stock, data.counted);
    if (difference === 0) return 0; // Stav sedí, není co zapisovat.
    const after = await stockRepo.changeStock(tx, data.productId, data.warehouseId, {
      quantity: difference,
    });
    await stockRepo.insertMovement(tx, {
      productId: data.productId,
      warehouseId: data.warehouseId,
      type: "INVENTORY",
      quantityChange: difference,
      balanceAfter: after.quantity,
      note: data.note ?? `Inventura: evidováno ${stock.quantity}, napočítáno ${data.counted}`,
    });
    return difference;
  });
}

export function listMovements(filter: {
  productId?: number;
  warehouseId?: number;
  type?: MovementType;
  orderId?: number;
}) {
  return stockRepo.listMovements(db(), { ...filter, limit: 300 });
}

/** Přehled zásob: produkt × sklad, s barevným označením toho, co hoří. */
export async function getStockOverview() {
  const exec = db();
  const [warehouses, products, matrix] = await Promise.all([
    warehouseRepo.listWarehouses(exec),
    productRepo.listProductsWithStock(exec),
    stockRepo.stockMatrix(exec),
  ]);
  const key = (p: number, w: number) => `${p}:${w}`;
  const cells = new Map(matrix.map((m) => [key(m.productId, m.warehouseId), m]));
  return {
    warehouses,
    rows: products
      .filter((p) => p.active)
      .map((p) => ({
        ...p,
        free: p.quantity - p.reserved,
        health: stockHealth(p.quantity - p.reserved, p.minStock),
        byWarehouse: warehouses.map((w) => {
          const c = cells.get(key(p.id, w.id));
          return { warehouseId: w.id, quantity: c?.quantity ?? 0, reserved: c?.reserved ?? 0 };
        }),
      })),
  };
}

/** Co doobjednat: produkty, jejichž volná zásoba klesla pod minimum. */
export async function getProductsToReorder() {
  const rows = await stockRepo.productsBelowMinimum(db());
  return rows.map((r) => ({
    ...r,
    missing: r.minStock - r.free,
    health: stockHealth(r.free, r.minStock),
  }));
}
