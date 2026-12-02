import { BusinessRuleError, NotFoundError } from "@/lib/domain/errors";
import { stockHealth } from "@/lib/domain/stock";
import * as categoryRepo from "@/lib/repositories/categoryRepository";
import { db, runInTransaction, type Executor } from "@/lib/repositories/executor";
import * as productRepo from "@/lib/repositories/productRepository";
import * as stockRepo from "@/lib/repositories/stockRepository";
import * as warehouseRepo from "@/lib/repositories/warehouseRepository";
import { categorySchema, parse, productSchema, ValidationError } from "./validation";

// ---------- Kategorie ----------

export function listCategories() {
  return categoryRepo.listCategoriesWithCounts(db());
}

export async function createCategory(input: unknown) {
  const { name } = parse(categorySchema, input);
  return runInTransaction(async (tx) => {
    if (await categoryRepo.findCategoryByName(tx, name)) {
      throw new ValidationError({ name: ["Kategorie s tímto názvem už existuje."] });
    }
    return categoryRepo.insertCategory(tx, name);
  });
}

export async function renameCategory(id: number, input: unknown) {
  const { name } = parse(categorySchema, input);
  await runInTransaction(async (tx) => {
    if (!(await categoryRepo.findCategoryById(tx, id))) throw new NotFoundError("Kategorie");
    const sameName = await categoryRepo.findCategoryByName(tx, name);
    if (sameName && sameName.id !== id) {
      throw new ValidationError({ name: ["Kategorie s tímto názvem už existuje."] });
    }
    await categoryRepo.renameCategory(tx, id, name);
  });
}

export async function deleteCategory(id: number) {
  await runInTransaction(async (tx) => {
    const n = await categoryRepo.countProductsInCategory(tx, id);
    if (n > 0) {
      throw new BusinessRuleError(
        `Kategorii nelze smazat, obsahuje ${n} produktů. Nejdřív je přeřaďte.`,
      );
    }
    await categoryRepo.deleteCategory(tx, id);
  });
}

// ---------- Produkty ----------

export async function listProducts(filter: { search?: string; categoryId?: number } = {}) {
  const rows = await productRepo.listProductsWithStock(db(), filter);
  return rows.map((p) => ({
    ...p,
    free: p.quantity - p.reserved,
    health: p.active ? stockHealth(p.quantity - p.reserved, p.minStock) : ("OK" as const),
  }));
}

export function listProductOptions() {
  return productRepo.listActiveProducts(db());
}

export async function getProductDetail(id: number) {
  const exec = db();
  const product = await productRepo.findProductById(exec, id);
  if (!product) throw new NotFoundError("Produkt");
  const [categories, stock, movements] = await Promise.all([
    productRepo.categoriesOfProduct(exec, id),
    stockRepo.stockOfProduct(exec, id),
    stockRepo.listMovements(exec, { productId: id, limit: 100 }),
  ]);
  const free = stock.reduce((s, w) => s + w.quantity - w.reserved, 0);
  return { product, categories, stock, movements, free, health: stockHealth(free, product.minStock) };
}

async function assertCategoriesExist(tx: Executor, ids: number[]) {
  const unique = [...new Set(ids)];
  if ((await categoryRepo.countExistingCategories(tx, unique)) !== unique.length) {
    throw new ValidationError({ categoryIds: ["Vybraná kategorie neexistuje."] });
  }
  return unique;
}

export async function createProduct(input: unknown) {
  const data = parse(productSchema, input);
  return runInTransaction(async (tx) => {
    if (await productRepo.findProductByCode(tx, data.code)) {
      throw new ValidationError({ code: ["Produkt s tímto kódem už existuje."] });
    }
    const categoryIds = await assertCategoriesExist(tx, data.categoryIds);
    const product = await productRepo.insertProduct(tx, {
      code: data.code,
      name: data.name,
      description: data.description,
      purchasePrice: data.purchasePrice,
      salePrice: data.salePrice,
      minStock: data.minStock,
      active: data.active,
    });
    await productRepo.setProductCategories(tx, product.id, categoryIds);
    // Nový produkt má na každém skladě nulový stav, aby šel rovnou naskladnit.
    const warehouses = await warehouseRepo.listWarehouses(tx);
    await stockRepo.ensureStockRows(tx, product.id, warehouses.map((w) => w.id));
    return product;
  });
}

/**
 * Úprava produktu včetně ceny. Objednávky si cenu drží ve svých položkách (unit_price),
 * takže změna ceníku je zpětně neovlivní.
 */
export async function updateProduct(id: number, input: unknown) {
  const data = parse(productSchema, input);
  await runInTransaction(async (tx) => {
    if (!(await productRepo.findProductById(tx, id))) throw new NotFoundError("Produkt");
    const sameCode = await productRepo.findProductByCode(tx, data.code);
    if (sameCode && sameCode.id !== id) {
      throw new ValidationError({ code: ["Produkt s tímto kódem už existuje."] });
    }
    const categoryIds = await assertCategoriesExist(tx, data.categoryIds);
    await productRepo.updateProduct(tx, id, {
      code: data.code,
      name: data.name,
      description: data.description,
      purchasePrice: data.purchasePrice,
      salePrice: data.salePrice,
      minStock: data.minStock,
      active: data.active,
    });
    await productRepo.setProductCategories(tx, id, categoryIds);
  });
}

// ---------- Sklady ----------

export function listWarehouses() {
  return warehouseRepo.listWarehouses(db());
}

/** Založí sklad a všem existujícím produktům na něm vytvoří nulový stav. */
export async function createWarehouse(data: {
  code: string;
  name: string;
  address?: string | null;
  priority: number;
}) {
  return runInTransaction(async (tx) => {
    const warehouse = await warehouseRepo.insertWarehouse(tx, data);
    const products = await productRepo.listProductsWithStock(tx);
    for (const p of products) await stockRepo.ensureStockRows(tx, p.id, [warehouse.id]);
    return warehouse;
  });
}
