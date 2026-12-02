import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { categories, orderItems, orders, productCategories } from "@/lib/db/schema";
import type { Executor } from "./executor";

/**
 * Obrat expedovaných objednávek po kategoriích v zadaném období.
 * Produkt může patřit do více kategorií, jeho tržba se pak započítá do každé z nich
 * (součet řádků proto může být vyšší než celkový obrat – viz README).
 */
export async function turnoverByCategory(exec: Executor, from: Date, to: Date) {
  return exec
    .select({
      categoryId: categories.id,
      categoryName: sql<string>`coalesce(${categories.name}, 'Bez kategorie')`,
      orderCount: sql<number>`count(distinct ${orders.id})::int`,
      unitsSold: sql<number>`sum(${orderItems.quantity})::int`,
      revenue: sql<number>`sum(${orderItems.quantity} * ${orderItems.unitPrice})::float8`,
    })
    .from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .leftJoin(productCategories, eq(productCategories.productId, orderItems.productId))
    .leftJoin(categories, eq(categories.id, productCategories.categoryId))
    .where(and(eq(orders.status, "SHIPPED"), gte(orders.shippedAt, from), lt(orders.shippedAt, to)))
    .groupBy(categories.id, categories.name)
    .orderBy(desc(sql`sum(${orderItems.quantity} * ${orderItems.unitPrice})`));
}

/** Celkový obrat bez dvojího započítání produktů ve více kategoriích. */
export async function totalTurnover(exec: Executor, from: Date, to: Date) {
  const [row] = await exec
    .select({
      orderCount: sql<number>`count(distinct ${orders.id})::int`,
      revenue: sql<number>`coalesce(sum(${orderItems.quantity} * ${orderItems.unitPrice}), 0)::float8`,
    })
    .from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(and(eq(orders.status, "SHIPPED"), gte(orders.shippedAt, from), lt(orders.shippedAt, to)));
  return row;
}

export async function orderCountsByStatus(exec: Executor) {
  return exec
    .select({ status: orders.status, count: sql<number>`count(*)::int` })
    .from(orders)
    .groupBy(orders.status);
}
