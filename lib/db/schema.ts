import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  check,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/*
 * Datový model skladu. Z tohoto souboru generuje drizzle-kit SQL migrace (složka drizzle/).
 *
 * Klíčová myšlenka: fyzický stav zásob (stock_levels.quantity) se nikdy nemění „jen tak“.
 * Každá změna má svůj záznam v knize pohybů (stock_movements), takže jde vždy dohledat,
 * proč je na skladě 17 kusů a ne 20.
 */

// ---------- Číselníky ----------

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const warehouses = pgTable("warehouses", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  address: varchar("address", { length: 200 }),
  // Nižší číslo = sklad, ze kterého se vydává přednostně (Hradec před garáží).
  priority: integer("priority").notNull().default(100),
});

// ---------- Produkty ----------

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    // Barevná varianta je samostatný produkt s vlastním kódem (viz README, Rozhodnutí 4).
    code: varchar("code", { length: 40 }).notNull().unique(),
    name: varchar("name", { length: 200 }).notNull(),
    description: text("description"),
    purchasePrice: numeric("purchase_price", { precision: 10, scale: 2, mode: "number" }).notNull(),
    salePrice: numeric("sale_price", { precision: 10, scale: 2, mode: "number" }).notNull(),
    minStock: integer("min_stock").notNull().default(0),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("products_prices_non_negative", sql`${t.purchasePrice} >= 0 AND ${t.salePrice} >= 0`),
    check("products_min_stock_non_negative", sql`${t.minStock} >= 0`),
  ],
);

// Vazba M:N produkt–kategorie: tatáž káča je „pro batolata“ i „dárky do 500 Kč“.
export const productCategories = pgTable(
  "product_categories",
  {
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.categoryId] })],
);

// ---------- Zásoby ----------

// Aktuální stav jednoho produktu na jednom skladě.
//  quantity = fyzicky na skladě, reserved = z toho rezervováno rozpracovanými objednávkami.
//  Volné = quantity - reserved. Databáze sama nedovolí zápornou ani přerezervovanou zásobu.
export const stockLevels = pgTable(
  "stock_levels",
  {
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    warehouseId: integer("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull().default(0),
    reserved: integer("reserved").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.productId, t.warehouseId] }),
    check("stock_quantity_non_negative", sql`${t.quantity} >= 0`),
    check("stock_reserved_valid", sql`${t.reserved} >= 0 AND ${t.reserved} <= ${t.quantity}`),
  ],
);

export const movementType = pgEnum("movement_type", [
  "RECEIPT", // příjem zboží od dodavatele
  "ISSUE", // výdej k objednávce (expedice)
  "TRANSFER_OUT", // přesun – odchod ze skladu
  "TRANSFER_IN", // přesun – příchod do skladu
  "INVENTORY", // inventurní srovnání stavu
]);

// Kniha pohybů: do tabulky se jen přidává, nic se v ní neupravuje ani nemaže.
export const stockMovements = pgTable(
  "stock_movements",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    warehouseId: integer("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    type: movementType("type").notNull(),
    // Kladné číslo = přibylo, záporné = ubylo.
    quantityChange: integer("quantity_change").notNull(),
    // Stav na skladě po provedení pohybu – rovnou odpovídá na otázku „proč 17 a ne 20“.
    balanceAfter: integer("balance_after").notNull(),
    orderId: integer("order_id").references(() => orders.id, { onDelete: "restrict" }),
    // Oba pohyby jednoho přesunu sdílejí stejné transfer_id.
    transferId: uuid("transfer_id"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("movement_change_not_zero", sql`${t.quantityChange} <> 0`),
    check("movement_balance_non_negative", sql`${t.balanceAfter} >= 0`),
    index("stock_movements_product_idx").on(t.productId, t.createdAt),
    index("stock_movements_order_idx").on(t.orderId),
  ],
);

// ---------- Zákazníci a objednávky ----------

// Zákazník se nemaže (vrací se s reklamacemi), proto na něj objednávky odkazují s RESTRICT.
export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  phone: varchar("phone", { length: 30 }),
  street: varchar("street", { length: 200 }),
  city: varchar("city", { length: 100 }),
  zip: varchar("zip", { length: 10 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderStatus = pgEnum("order_status", [
  "NEW", // přijatá, zboží je rezervované
  "PAID", // zaplacená, zboží stále rezervované
  "SHIPPED", // expedovaná, zboží fyzicky odešlo ze skladu
  "CANCELLED", // zrušená, rezervace uvolněna
]);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    customerId: integer("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    status: orderStatus("status").notNull().default("NEW"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    shippedAt: timestamp("shipped_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (t) => [index("orders_customer_idx").on(t.customerId), index("orders_status_idx").on(t.status)],
);

// Vazba M:N objednávka–produkt s vlastními atributy.
// unit_price je kopie prodejní ceny v okamžiku objednání, takže pozdější změna ceníku
// objednávku neovlivní.
export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price", { precision: 10, scale: 2, mode: "number" }).notNull(),
  },
  (t) => [
    unique("order_items_order_product_uq").on(t.orderId, t.productId),
    check("order_items_quantity_positive", sql`${t.quantity} > 0`),
    check("order_items_price_non_negative", sql`${t.unitPrice} >= 0`),
  ],
);

// Ze kterého skladu se položka bere. Jedna položka může být rozdělená na více skladů.
// Dokud objednávka není expedovaná, jde o rezervaci; po expedici o skutečný výdej.
export const orderItemAllocations = pgTable(
  "order_item_allocations",
  {
    id: serial("id").primaryKey(),
    orderItemId: integer("order_item_id")
      .notNull()
      .references(() => orderItems.id, { onDelete: "cascade" }),
    warehouseId: integer("warehouse_id")
      .notNull()
      .references(() => warehouses.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull(),
  },
  (t) => [
    unique("allocations_item_warehouse_uq").on(t.orderItemId, t.warehouseId),
    check("allocations_quantity_positive", sql`${t.quantity} > 0`),
  ],
);
