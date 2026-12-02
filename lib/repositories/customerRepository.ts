import { asc, eq, ilike, or, sql } from "drizzle-orm";
import { customers, orders } from "@/lib/db/schema";
import type { Executor } from "./executor";

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = Omit<typeof customers.$inferInsert, "id" | "createdAt">;

// Záměrně tu není funkce pro smazání zákazníka – zákazník se nemaže (pravidlo klienta).

export async function listCustomers(exec: Executor, search?: string) {
  const pattern = search ? `%${search}%` : undefined;
  return exec
    .select({
      id: customers.id,
      firstName: customers.firstName,
      lastName: customers.lastName,
      email: customers.email,
      phone: customers.phone,
      city: customers.city,
      orderCount: sql<number>`count(${orders.id})::int`,
    })
    .from(customers)
    .leftJoin(orders, eq(orders.customerId, customers.id))
    .where(
      pattern
        ? or(
            ilike(customers.lastName, pattern),
            ilike(customers.firstName, pattern),
            ilike(customers.email, pattern),
            ilike(customers.phone, pattern),
          )
        : undefined,
    )
    .groupBy(customers.id)
    .orderBy(asc(customers.lastName), asc(customers.firstName));
}

export async function listCustomerOptions(exec: Executor) {
  return exec
    .select({
      id: customers.id,
      firstName: customers.firstName,
      lastName: customers.lastName,
      email: customers.email,
    })
    .from(customers)
    .orderBy(asc(customers.lastName), asc(customers.firstName));
}

export async function findCustomerById(exec: Executor, id: number): Promise<Customer | undefined> {
  const [row] = await exec.select().from(customers).where(eq(customers.id, id));
  return row;
}

export async function findCustomerByEmail(exec: Executor, email: string): Promise<Customer | undefined> {
  const [row] = await exec.select().from(customers).where(eq(customers.email, email));
  return row;
}

export async function insertCustomer(exec: Executor, data: NewCustomer): Promise<Customer> {
  const [row] = await exec.insert(customers).values(data).returning();
  return row;
}

export async function updateCustomer(exec: Executor, id: number, data: NewCustomer): Promise<void> {
  await exec.update(customers).set(data).where(eq(customers.id, id));
}
