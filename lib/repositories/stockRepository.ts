import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { orders, products, stockLevels, stockMovements, warehouses } from "@/lib/db/schema";
import type { Executor } from "./executor";

export type MovementType = (typeof stockMovements.$inferSelect)["type"];

export interface LockedStock {
  productId: number;
  warehouseId: number;
  priority: number;
  quantity: number;
  reserved: number;
}

/** Založí nulové řádky zásob pro produkt na všech zadaných skladech (pokud ještě nejsou). */
export async function ensureStockRows(
  exec: Executor,
  productId: number,
  warehouseIds: number[],
): Promise<void> {
  if (warehouseIds.length === 0) return;
  await exec
    .insert(stockLevels)
    .values(warehouseIds.map((warehouseId) => ({ productId, warehouseId })))
    .onConflictDoNothing();
}

/**
 * Načte a ZAMKNE řádky zásob daných produktů (SELECT ... FOR UPDATE).
 * Souběžná transakce, která chce stejné zboží, musí počkat, až tahle skončí.
 * Řádky se zamykají vždy ve stejném pořadí (produkt, sklad), aby nevznikl deadlock.
 */
export async function lockStockForProducts(exec: Executor, productIds: number[]): Promise<LockedStock[]> {
  if (productIds.length === 0) return [];
  return exec
    .select({
      productId: stockLevels.productId,
      warehouseId: stockLevels.warehouseId,
      priority: warehouses.priority,
      quantity: stockLevels.quantity,
      reserved: stockLevels.reserved,
    })
    .from(stockLevels)
    .innerJoin(warehouses, eq(warehouses.id, stockLevels.warehouseId))
    .where(inArray(stockLevels.productId, productIds))
    .orderBy(asc(stockLevels.productId), asc(stockLevels.warehouseId))
    .for("update", { of: stockLevels });
}

export async function lockStock(
  exec: Executor,
  productId: number,
  warehouseId: number,
): Promise<LockedStock | undefined> {
  const rows = await lockStockForProducts(exec, [productId]);
  return rows.find((r) => r.warehouseId === warehouseId);
}

/**
 * Změní stav zásoby o zadané rozdíly a vrátí nový stav.
 * Kontroly v databázi (CHECK) jsou poslední pojistka: kdyby služba udělala chybu,
 * záporný stav ani přerezervování databáze nepřijme.
 */
export async function changeStock(
  exec: Executor,
  productId: number,
  warehouseId: number,
  delta: { quantity?: number; reserved?: number },
): Promise<{ quantity: number; reserved: number }> {
  const [row] = await exec
    .update(stockLevels)
    .set({
      quantity: sql`${stockLevels.quantity} + ${delta.quantity ?? 0}`,
      reserved: sql`${stockLevels.reserved} + ${delta.reserved ?? 0}`,
    })
    .where(and(eq(stockLevels.productId, productId), eq(stockLevels.warehouseId, warehouseId)))
    .returning({ quantity: stockLevels.quantity, reserved: stockLevels.reserved });
  if (!row) throw new Error(`Chybí řádek zásob pro produkt ${productId} a sklad ${warehouseId}.`);
  return row;
}

export async function insertMovement(
  exec: Executor,
  data: {
    productId: number;
    warehouseId: number;
    type: MovementType;
    quantityChange: number;
    balanceAfter: number;
    orderId?: number | null;
    transferId?: string | null;
    note?: string | null;
  },
): Promise<void> {
  await exec.insert(stockMovements).values(data);
}

/** Stav produktu po skladech. */
export async function stockOfProduct(exec: Executor, productId: number) {
  return exec
    .select({
      warehouseId: warehouses.id,
      warehouseName: warehouses.name,
      quantity: sql<number>`coalesce(${stockLevels.quantity}, 0)`,
      reserved: sql<number>`coalesce(${stockLevels.reserved}, 0)`,
    })
    .from(warehouses)
    .leftJoin(
      stockLevels,
      and(eq(stockLevels.warehouseId, warehouses.id), eq(stockLevels.productId, productId)),
    )
    .orderBy(asc(warehouses.priority));
}

/** Celá matice produkt × sklad pro přehled zásob. */
export async function stockMatrix(exec: Executor) {
  return exec
    .select({
      productId: stockLevels.productId,
      warehouseId: stockLevels.warehouseId,
      quantity: stockLevels.quantity,
      reserved: stockLevels.reserved,
    })
    .from(stockLevels);
}

export interface MovementFilter {
  productId?: number;
  warehouseId?: number;
  type?: MovementType;
  orderId?: number;
  limit?: number;
}

export async function listMovements(exec: Executor, filter: MovementFilter = {}) {
  const conditions: SQL[] = [];
  if (filter.productId) conditions.push(eq(stockMovements.productId, filter.productId));
  if (filter.warehouseId) conditions.push(eq(stockMovements.warehouseId, filter.warehouseId));
  if (filter.type) conditions.push(eq(stockMovements.type, filter.type));
  if (filter.orderId) conditions.push(eq(stockMovements.orderId, filter.orderId));

  return exec
    .select({
      id: stockMovements.id,
      createdAt: stockMovements.createdAt,
      type: stockMovements.type,
      quantityChange: stockMovements.quantityChange,
      balanceAfter: stockMovements.balanceAfter,
      note: stockMovements.note,
      orderId: stockMovements.orderId,
      transferId: stockMovements.transferId,
      productId: products.id,
      productCode: products.code,
      productName: products.name,
      warehouseId: warehouses.id,
      warehouseName: warehouses.name,
      orderStatus: orders.status,
    })
    .from(stockMovements)
    .innerJoin(products, eq(products.id, stockMovements.productId))
    .innerJoin(warehouses, eq(warehouses.id, stockMovements.warehouseId))
    .leftJoin(orders, eq(orders.id, stockMovements.orderId))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(stockMovements.createdAt), desc(stockMovements.id))
    .limit(filter.limit ?? 200);
}

/** Součet pohybů – musí vždy odpovídat fyzickému stavu (využívají testy). */
export async function sumOfMovements(exec: Executor, productId: number, warehouseId: number) {
  const [row] = await exec
    .select({ total: sql<number>`coalesce(sum(${stockMovements.quantityChange}), 0)::int` })
    .from(stockMovements)
    .where(and(eq(stockMovements.productId, productId), eq(stockMovements.warehouseId, warehouseId)));
  return row.total;
}

/** Aktivní produkty, jejichž volná zásoba (přes všechny sklady) je pod minimem. */
export async function productsBelowMinimum(exec: Executor) {
  const free = sql<number>`coalesce(sum(${stockLevels.quantity} - ${stockLevels.reserved}), 0)::int`;
  return exec
    .select({
      id: products.id,
      code: products.code,
      name: products.name,
      minStock: products.minStock,
      free,
      quantity: sql<number>`coalesce(sum(${stockLevels.quantity}), 0)::int`,
    })
    .from(products)
    .leftJoin(stockLevels, eq(stockLevels.productId, products.id))
    .where(eq(products.active, true))
    .groupBy(products.id)
    .having(sql`coalesce(sum(${stockLevels.quantity} - ${stockLevels.reserved}), 0) < ${products.minStock}`)
    .orderBy(free, asc(products.name));
}
