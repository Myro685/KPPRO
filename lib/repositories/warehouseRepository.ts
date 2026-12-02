import { asc, eq } from "drizzle-orm";
import { warehouses } from "@/lib/db/schema";
import type { Executor } from "./executor";

export type Warehouse = typeof warehouses.$inferSelect;

export async function listWarehouses(exec: Executor): Promise<Warehouse[]> {
  return exec.select().from(warehouses).orderBy(asc(warehouses.priority), asc(warehouses.id));
}

export async function findWarehouseById(exec: Executor, id: number): Promise<Warehouse | undefined> {
  const [row] = await exec.select().from(warehouses).where(eq(warehouses.id, id));
  return row;
}

export async function insertWarehouse(
  exec: Executor,
  data: { code: string; name: string; address?: string | null; priority: number },
): Promise<Warehouse> {
  const [row] = await exec.insert(warehouses).values(data).returning();
  return row;
}
