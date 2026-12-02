import { and, asc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { categories, productCategories, products, stockLevels } from "@/lib/db/schema";
import type { Executor } from "./executor";

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export interface ProductListFilter {
  search?: string;
  categoryId?: number;
}

/** Seznam produktů včetně součtu zásob přes všechny sklady. */
export async function listProductsWithStock(exec: Executor, filter: ProductListFilter = {}) {
  const conditions = [];
  if (filter.search) {
    const pattern = `%${filter.search}%`;
    conditions.push(or(ilike(products.name, pattern), ilike(products.code, pattern)));
  }
  if (filter.categoryId) {
    conditions.push(
      inArray(
        products.id,
        exec
          .select({ id: productCategories.productId })
          .from(productCategories)
          .where(eq(productCategories.categoryId, filter.categoryId)),
      ),
    );
  }

  return exec
    .select({
      id: products.id,
      code: products.code,
      name: products.name,
      salePrice: products.salePrice,
      minStock: products.minStock,
      active: products.active,
      quantity: sql<number>`coalesce(sum(${stockLevels.quantity}), 0)::int`,
      reserved: sql<number>`coalesce(sum(${stockLevels.reserved}), 0)::int`,
    })
    .from(products)
    .leftJoin(stockLevels, eq(stockLevels.productId, products.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(products.id)
    .orderBy(asc(products.name), asc(products.code));
}

export async function findProductById(exec: Executor, id: number): Promise<Product | undefined> {
  const [row] = await exec.select().from(products).where(eq(products.id, id));
  return row;
}

export async function findProductsByIds(exec: Executor, ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  return exec.select().from(products).where(inArray(products.id, ids));
}

export async function findProductByCode(exec: Executor, code: string): Promise<Product | undefined> {
  const [row] = await exec.select().from(products).where(eq(products.code, code));
  return row;
}

export async function listActiveProducts(exec: Executor) {
  return exec
    .select({ id: products.id, code: products.code, name: products.name, salePrice: products.salePrice })
    .from(products)
    .where(eq(products.active, true))
    .orderBy(asc(products.name));
}

export async function insertProduct(exec: Executor, data: NewProduct): Promise<Product> {
  const [row] = await exec.insert(products).values(data).returning();
  return row;
}

export async function updateProduct(
  exec: Executor,
  id: number,
  data: Partial<Omit<NewProduct, "id" | "createdAt">>,
): Promise<void> {
  await exec.update(products).set(data).where(eq(products.id, id));
}

export async function categoriesOfProduct(exec: Executor, productId: number) {
  return exec
    .select({ id: categories.id, name: categories.name })
    .from(productCategories)
    .innerJoin(categories, eq(categories.id, productCategories.categoryId))
    .where(eq(productCategories.productId, productId))
    .orderBy(asc(categories.name));
}

/** Nastaví kategorie produktu (vazba M:N) – staré vazby smaže a vloží nové. */
export async function setProductCategories(
  exec: Executor,
  productId: number,
  categoryIds: number[],
): Promise<void> {
  await exec.delete(productCategories).where(eq(productCategories.productId, productId));
  if (categoryIds.length > 0) {
    await exec
      .insert(productCategories)
      .values(categoryIds.map((categoryId) => ({ productId, categoryId })));
  }
}
