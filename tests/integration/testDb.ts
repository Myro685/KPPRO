import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Pool } from "pg";
import { createDatabase, setDb, type Database } from "@/lib/db/client";
import * as catalog from "@/lib/services/catalogService";
import * as customers from "@/lib/services/customerService";
import * as stock from "@/lib/services/stockService";

/**
 * Integrační testy běží proti skutečnému PostgreSQL v Dockeru (Testcontainers).
 * Na databázi se provedou stejné migrace jako v produkci.
 */
export async function startTestDatabase() {
  const container: StartedPostgreSqlContainer = await new PostgreSqlContainer("postgres:17-alpine").start();
  const { db, pool } = createDatabase(container.getConnectionUri());
  await migrate(db, { migrationsFolder: "./drizzle" });
  setDb(db);
  return {
    db,
    async stop() {
      await (pool as Pool).end();
      await container.stop();
    },
  };
}

export async function resetDatabase(db: Database) {
  await db.execute(sql`
    TRUNCATE stock_movements, order_item_allocations, order_items, orders, customers,
             stock_levels, product_categories, products, categories, warehouses
    RESTART IDENTITY CASCADE
  `);
}

/** Základní data: dva sklady, jedna kategorie, jeden zákazník, jeden produkt. */
export async function seedBasics(opts: { hradec?: number; garaz?: number; price?: number } = {}) {
  const hradec = await catalog.createWarehouse({ code: "HK", name: "Hradec", priority: 1 });
  const garaz = await catalog.createWarehouse({ code: "TR", name: "Garáž", priority: 2 });
  const category = await catalog.createCategory({ name: "Káči" });
  const customer = await customers.createCustomer({
    firstName: "Test",
    lastName: "Zákazník",
    email: "test@example.com",
  });
  const product = await catalog.createProduct({
    code: "KAC-1",
    name: "Káča",
    purchasePrice: 80,
    salePrice: opts.price ?? 200,
    minStock: 2,
    categoryIds: [category.id],
  });
  if (opts.hradec) await stock.receiveStock({ productId: product.id, warehouseId: hradec.id, quantity: opts.hradec });
  if (opts.garaz) await stock.receiveStock({ productId: product.id, warehouseId: garaz.id, quantity: opts.garaz });
  return { hradec, garaz, category, customer, product };
}
