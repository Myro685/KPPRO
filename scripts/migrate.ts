import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDatabase } from "../lib/db/client";

// Provede všechny dosud neprovedené SQL migrace ze složky drizzle/.
// Drizzle si provedené migrace eviduje v tabulce drizzle.__drizzle_migrations.
async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Není nastavena proměnná prostředí DATABASE_URL.");
  const { db, pool } = createDatabase(url);
  await migrate(db, { migrationsFolder: "./drizzle" });
  await pool.end();
  console.log("Migrace provedeny.");
}

main().catch((err) => {
  console.error("Migrace selhaly:", err);
  process.exit(1);
});
