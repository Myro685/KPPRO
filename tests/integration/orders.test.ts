import { sql } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/client";
import { InsufficientStockError } from "@/lib/domain/errors";
import { db as executor } from "@/lib/repositories/executor";
import * as stockRepo from "@/lib/repositories/stockRepository";
import * as catalog from "@/lib/services/catalogService";
import * as orders from "@/lib/services/orderService";
import * as stock from "@/lib/services/stockService";
import { resetDatabase, seedBasics, startTestDatabase } from "./testDb";

let testDb: Awaited<ReturnType<typeof startTestDatabase>>;
let db: Database;

beforeAll(async () => {
  testDb = await startTestDatabase();
  db = testDb.db;
});
afterAll(async () => testDb?.stop());
beforeEach(async () => resetDatabase(db));

async function stockOf(productId: number) {
  const rows = await stockRepo.stockOfProduct(executor(), productId);
  return Object.fromEntries(rows.map((r) => [r.warehouseName, { quantity: r.quantity, reserved: r.reserved }]));
}

/** Kniha pohybů musí vždy sedět s fyzickým stavem. */
async function expectLedgerConsistent(productId: number, warehouseIds: number[]) {
  const rows = await stockRepo.stockOfProduct(executor(), productId);
  for (const warehouseId of warehouseIds) {
    const row = rows.find((r) => r.warehouseId === warehouseId)!;
    expect(await stockRepo.sumOfMovements(executor(), productId, warehouseId)).toBe(row.quantity);
  }
}

describe("objednávka a zásoby (integrační test proti PostgreSQL)", () => {
  it("při přijetí rezervuje, při expedici vydá a zapíše pohyb", async () => {
    const { product, customer, hradec, garaz } = await seedBasics({ hradec: 10 });

    const orderId = await orders.createOrder({
      customerId: customer.id,
      lines: [{ productId: product.id, quantity: 3 }],
    });
    expect((await stockOf(product.id)).Hradec).toEqual({ quantity: 10, reserved: 3 });

    await orders.markPaid(orderId);
    await orders.shipOrder(orderId);

    expect((await stockOf(product.id)).Hradec).toEqual({ quantity: 7, reserved: 0 });
    const issues = await stock.listMovements({ orderId });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ type: "ISSUE", quantityChange: -3, balanceAfter: 7, warehouseName: "Hradec" });
    await expectLedgerConsistent(product.id, [hradec.id, garaz.id]);
  });

  it("odmítne objednávku, na kterou nejsou zásoby, a nic neuloží", async () => {
    const { product, customer } = await seedBasics({ hradec: 2, garaz: 1 });

    await expect(
      orders.createOrder({ customerId: customer.id, lines: [{ productId: product.id, quantity: 4 }] }),
    ).rejects.toBeInstanceOf(InsufficientStockError);

    expect(await orders.listOrders()).toHaveLength(0);
    expect((await stockOf(product.id)).Hradec.reserved).toBe(0);
  });

  it("započítá rezervace jiných objednávek – „dost zásob“ znamená volné zásoby", async () => {
    const { product, customer } = await seedBasics({ hradec: 5 });
    await orders.createOrder({ customerId: customer.id, lines: [{ productId: product.id, quantity: 4 }] });

    await expect(
      orders.createOrder({ customerId: customer.id, lines: [{ productId: product.id, quantity: 2 }] }),
    ).rejects.toThrow(/volných je jen 1 ks/);
  });

  it("dvě souběžné objednávky na poslední kus – projde právě jedna", async () => {
    const { product, customer } = await seedBasics({ hradec: 1 });
    const attempt = () =>
      orders.createOrder({ customerId: customer.id, lines: [{ productId: product.id, quantity: 1 }] });

    const results = await Promise.allSettled([attempt(), attempt(), attempt()]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(rejected).toHaveLength(2);
    // Selhaly kvůli nedostatku zásob (ne kvůli deadlocku nebo porušení CHECK v databázi).
    for (const r of rejected) expect(r.reason).toBeInstanceOf(InsufficientStockError);
    expect((await stockOf(product.id)).Hradec).toEqual({ quantity: 1, reserved: 1 });
  });

  it("rozdělí položku mezi dva sklady a vydá z obou", async () => {
    const { product, customer, hradec, garaz } = await seedBasics({ hradec: 3, garaz: 4 });

    const orderId = await orders.createOrder({
      customerId: customer.id,
      lines: [{ productId: product.id, quantity: 5 }],
    });
    const detail = await orders.getOrderDetail(orderId);
    expect(detail.items[0].allocations.map((a) => [a.warehouseName, a.quantity])).toEqual([
      ["Hradec", 3],
      ["Garáž", 2],
    ]);

    await orders.shipOrder(orderId);
    expect(await stockOf(product.id)).toEqual({
      Hradec: { quantity: 0, reserved: 0 },
      Garáž: { quantity: 2, reserved: 0 },
    });
    await expectLedgerConsistent(product.id, [hradec.id, garaz.id]);
  });

  it("zrušení uvolní rezervaci a objednávka zůstane dohledatelná", async () => {
    const { product, customer } = await seedBasics({ hradec: 5 });
    const orderId = await orders.createOrder({
      customerId: customer.id,
      lines: [{ productId: product.id, quantity: 5 }],
    });

    await orders.cancelOrder(orderId);

    expect((await stockOf(product.id)).Hradec).toEqual({ quantity: 5, reserved: 0 });
    expect((await orders.getOrderDetail(orderId)).order.status).toBe("CANCELLED");
    await expect(orders.shipOrder(orderId)).rejects.toThrow(/nelze převést/);
  });

  it("změna ceníku nezmění cenu v už přijaté objednávce", async () => {
    const { product, customer, category } = await seedBasics({ hradec: 5, price: 200 });
    const orderId = await orders.createOrder({
      customerId: customer.id,
      lines: [{ productId: product.id, quantity: 2 }],
    });

    await catalog.updateProduct(product.id, {
      code: product.code,
      name: product.name,
      purchasePrice: 80,
      salePrice: 350,
      minStock: 2,
      categoryIds: [category.id],
    });

    const detail = await orders.getOrderDetail(orderId);
    expect(detail.items[0].unitPrice).toBe(200);
    expect(detail.total).toBe(400);
  });

  it("po zaplacení jde položku navýšit jen do výše volných zásob", async () => {
    const { product, customer } = await seedBasics({ hradec: 4 });
    const orderId = await orders.createOrder({
      customerId: customer.id,
      lines: [{ productId: product.id, quantity: 2 }],
    });
    await orders.markPaid(orderId);
    const itemId = (await orders.getOrderDetail(orderId)).items[0].id;

    await orders.changeItemQuantity(orderId, itemId, 4);
    expect((await stockOf(product.id)).Hradec.reserved).toBe(4);

    await expect(orders.changeItemQuantity(orderId, itemId, 5)).rejects.toBeInstanceOf(InsufficientStockError);

    await orders.changeItemQuantity(orderId, itemId, 1);
    expect((await stockOf(product.id)).Hradec.reserved).toBe(1);
  });
});

describe("pohyby zásob", () => {
  it("přesun zapíše odchod i příchod se společným transfer_id", async () => {
    const { product, hradec, garaz } = await seedBasics({ garaz: 10 });

    await stock.transferStock({ productId: product.id, fromWarehouseId: garaz.id, toWarehouseId: hradec.id, quantity: 4 });

    expect(await stockOf(product.id)).toEqual({
      Hradec: { quantity: 4, reserved: 0 },
      Garáž: { quantity: 6, reserved: 0 },
    });
    const transfers = (await stock.listMovements({ productId: product.id })).filter((m) => m.transferId);
    expect(transfers.map((m) => m.type).sort()).toEqual(["TRANSFER_IN", "TRANSFER_OUT"]);
    expect(new Set(transfers.map((m) => m.transferId)).size).toBe(1);
    await expectLedgerConsistent(product.id, [hradec.id, garaz.id]);
  });

  it("nedovolí přesunout zboží rezervované objednávkou", async () => {
    const { product, customer, hradec, garaz } = await seedBasics({ hradec: 5 });
    await orders.createOrder({ customerId: customer.id, lines: [{ productId: product.id, quantity: 4 }] });

    await expect(
      stock.transferStock({ productId: product.id, fromWarehouseId: hradec.id, toWarehouseId: garaz.id, quantity: 2 }),
    ).rejects.toThrow(/nejvýš 1/);
  });

  it("inventura srovná stav a rozdíl je vidět v knize pohybů", async () => {
    const { product, garaz } = await seedBasics({ garaz: 20 });

    const diff = await stock.recordInventory({ productId: product.id, warehouseId: garaz.id, counted: 17 });

    expect(diff).toBe(-3);
    expect((await stockOf(product.id)).Garáž.quantity).toBe(17);
    const [last] = await stock.listMovements({ productId: product.id, type: "INVENTORY" });
    expect(last).toMatchObject({ quantityChange: -3, balanceAfter: 17 });
  });

  it("databáze sama odmítne záporný stav, i kdyby ho služba propustila", async () => {
    const { product, hradec } = await seedBasics({ hradec: 1 });
    await expect(
      db.transaction((tx) => stockRepo.changeStock(tx, product.id, hradec.id, { quantity: -2 })),
    ).rejects.toThrow();
  });
});

describe("zákazník", () => {
  it("zákazníka s objednávkou nejde smazat ani přímo v databázi", async () => {
    const { product, customer } = await seedBasics({ hradec: 1 });
    await orders.createOrder({ customerId: customer.id, lines: [{ productId: product.id, quantity: 1 }] });

    await expect(db.execute(sql`DELETE FROM customers WHERE id = ${customer.id}`)).rejects.toThrow();
  });
});
