import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import {
  customers,
  orderItemAllocations,
  orderItems,
  orders,
  products,
  warehouses,
} from "@/lib/db/schema";
import type { Executor } from "./executor";

export type Order = typeof orders.$inferSelect;
export type OrderStatus = Order["status"];

export async function insertOrder(
  exec: Executor,
  data: { customerId: number; note?: string | null },
): Promise<Order> {
  const [row] = await exec.insert(orders).values(data).returning();
  return row;
}

export async function insertOrderItem(
  exec: Executor,
  data: { orderId: number; productId: number; quantity: number; unitPrice: number },
): Promise<{ id: number }> {
  const [row] = await exec.insert(orderItems).values(data).returning({ id: orderItems.id });
  return row;
}

export async function insertAllocations(
  exec: Executor,
  rows: { orderItemId: number; warehouseId: number; quantity: number }[],
): Promise<void> {
  if (rows.length === 0) return;
  await exec.insert(orderItemAllocations).values(rows);
}

/** Načte objednávku a zamkne ji, aby ji souběžně nešlo např. expedovat i zrušit. */
export async function lockOrder(exec: Executor, id: number): Promise<Order | undefined> {
  const [row] = await exec.select().from(orders).where(eq(orders.id, id)).for("update");
  return row;
}

export async function findOrderById(exec: Executor, id: number): Promise<Order | undefined> {
  const [row] = await exec.select().from(orders).where(eq(orders.id, id));
  return row;
}

export async function setOrderStatus(
  exec: Executor,
  id: number,
  status: OrderStatus,
): Promise<void> {
  const now = new Date();
  await exec
    .update(orders)
    .set({
      status,
      ...(status === "PAID" ? { paidAt: now } : {}),
      ...(status === "SHIPPED" ? { shippedAt: now } : {}),
      ...(status === "CANCELLED" ? { cancelledAt: now } : {}),
    })
    .where(eq(orders.id, id));
}

/** Položky objednávky včetně rozdělení na sklady a priority skladů. */
export async function itemsWithAllocations(exec: Executor, orderId: number) {
  const items = await exec
    .select({
      id: orderItems.id,
      productId: orderItems.productId,
      productCode: products.code,
      productName: products.name,
      quantity: orderItems.quantity,
      unitPrice: orderItems.unitPrice,
    })
    .from(orderItems)
    .innerJoin(products, eq(products.id, orderItems.productId))
    .where(eq(orderItems.orderId, orderId))
    .orderBy(asc(products.name));

  const allocations = items.length
    ? await exec
        .select({
          id: orderItemAllocations.id,
          orderItemId: orderItemAllocations.orderItemId,
          warehouseId: orderItemAllocations.warehouseId,
          warehouseName: warehouses.name,
          priority: warehouses.priority,
          quantity: orderItemAllocations.quantity,
        })
        .from(orderItemAllocations)
        .innerJoin(warehouses, eq(warehouses.id, orderItemAllocations.warehouseId))
        .where(
          inArray(
            orderItemAllocations.orderItemId,
            items.map((i) => i.id),
          ),
        )
        .orderBy(asc(warehouses.priority))
    : [];

  return items.map((item) => ({
    ...item,
    allocations: allocations.filter((a) => a.orderItemId === item.id),
  }));
}

export async function updateItemQuantity(exec: Executor, itemId: number, quantity: number) {
  await exec.update(orderItems).set({ quantity }).where(eq(orderItems.id, itemId));
}

export async function deleteItem(exec: Executor, itemId: number) {
  await exec.delete(orderItems).where(eq(orderItems.id, itemId));
}

/** Upraví množství na alokaci; když klesne na nulu, alokaci smaže. Případně ji založí. */
export async function changeAllocation(
  exec: Executor,
  orderItemId: number,
  warehouseId: number,
  delta: number,
): Promise<void> {
  const [existing] = await exec
    .select()
    .from(orderItemAllocations)
    .where(
      and(
        eq(orderItemAllocations.orderItemId, orderItemId),
        eq(orderItemAllocations.warehouseId, warehouseId),
      ),
    );
  if (!existing) {
    if (delta <= 0) throw new Error("Nelze snížit neexistující alokaci.");
    await exec.insert(orderItemAllocations).values({ orderItemId, warehouseId, quantity: delta });
    return;
  }
  const next = existing.quantity + delta;
  if (next < 0) throw new Error("Alokace by byla záporná.");
  if (next === 0) {
    await exec.delete(orderItemAllocations).where(eq(orderItemAllocations.id, existing.id));
  } else {
    await exec
      .update(orderItemAllocations)
      .set({ quantity: next })
      .where(eq(orderItemAllocations.id, existing.id));
  }
}

export interface OrderListFilter {
  status?: OrderStatus;
  /** Více stavů najednou (např. vše, co čeká na expedici). */
  statuses?: OrderStatus[];
  customerId?: number;
  /** Nejstarší nahoře – fronta k vyřízení. */
  oldestFirst?: boolean;
  limit?: number;
}

export async function listOrders(exec: Executor, filter: OrderListFilter = {}) {
  const conditions: SQL[] = [];
  if (filter.status) conditions.push(eq(orders.status, filter.status));
  if (filter.statuses?.length) conditions.push(inArray(orders.status, filter.statuses));
  if (filter.customerId) conditions.push(eq(orders.customerId, filter.customerId));

  return exec
    .select({
      id: orders.id,
      status: orders.status,
      createdAt: orders.createdAt,
      shippedAt: orders.shippedAt,
      customerId: customers.id,
      customerName: sql<string>`${customers.firstName} || ' ' || ${customers.lastName}`,
      itemCount: sql<number>`count(${orderItems.id})::int`,
      total: sql<number>`coalesce(sum(${orderItems.quantity} * ${orderItems.unitPrice}), 0)::float8`,
    })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .leftJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(orders.id, customers.id)
    .orderBy(...(filter.oldestFirst ? [asc(orders.createdAt), asc(orders.id)] : [desc(orders.createdAt), desc(orders.id)]))
    .limit(filter.limit ?? 500);
}
