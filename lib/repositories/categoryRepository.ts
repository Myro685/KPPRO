import { asc, count, eq, inArray } from "drizzle-orm";
import { categories, productCategories } from "@/lib/db/schema";
import type { Executor } from "./executor";

export type Category = typeof categories.$inferSelect;

export async function listCategoriesWithCounts(exec: Executor) {
  return exec
    .select({
      id: categories.id,
      name: categories.name,
      productCount: count(productCategories.productId),
    })
    .from(categories)
    .leftJoin(productCategories, eq(productCategories.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.name));
}

export async function listCategories(exec: Executor): Promise<Category[]> {
  return exec.select().from(categories).orderBy(asc(categories.name));
}

export async function findCategoryById(exec: Executor, id: number): Promise<Category | undefined> {
  const [row] = await exec.select().from(categories).where(eq(categories.id, id));
  return row;
}

export async function findCategoryByName(exec: Executor, name: string) {
  const [row] = await exec.select().from(categories).where(eq(categories.name, name));
  return row;
}

export async function countExistingCategories(exec: Executor, ids: number[]): Promise<number> {
  if (ids.length === 0) return 0;
  const [row] = await exec
    .select({ n: count() })
    .from(categories)
    .where(inArray(categories.id, ids));
  return row.n;
}

export async function insertCategory(exec: Executor, name: string): Promise<Category> {
  const [row] = await exec.insert(categories).values({ name }).returning();
  return row;
}

export async function renameCategory(exec: Executor, id: number, name: string): Promise<void> {
  await exec.update(categories).set({ name }).where(eq(categories.id, id));
}

export async function countProductsInCategory(exec: Executor, id: number): Promise<number> {
  const [row] = await exec
    .select({ n: count() })
    .from(productCategories)
    .where(eq(productCategories.categoryId, id));
  return row.n;
}

export async function deleteCategory(exec: Executor, id: number): Promise<void> {
  await exec.delete(categories).where(eq(categories.id, id));
}
