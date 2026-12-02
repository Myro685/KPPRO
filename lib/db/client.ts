import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

// Jedno připojení (pool) pro celou aplikaci. Při vývoji Next.js modul opakovaně načítá,
// proto se instance drží v globalThis, aby nevznikaly stále nové pooly.
const globalForDb = globalThis as unknown as { __skladDb?: Database; __skladPool?: Pool };

export function createDatabase(connectionString: string): { db: Database; pool: Pool } {
  const pool = new Pool({ connectionString, max: 10 });
  return { db: drizzle(pool, { schema }), pool };
}

export function getDb(): Database {
  if (!globalForDb.__skladDb) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("Není nastavena proměnná prostředí DATABASE_URL (viz .env.example).");
    }
    const { db, pool } = createDatabase(url);
    globalForDb.__skladDb = db;
    globalForDb.__skladPool = pool;
  }
  return globalForDb.__skladDb;
}

/** Uzavře sdílený pool (pro skripty, které po doběhnutí končí). */
export async function closeDb(): Promise<void> {
  await globalForDb.__skladPool?.end();
  globalForDb.__skladPool = undefined;
  globalForDb.__skladDb = undefined;
}

/** Jen pro testy: podstrčí databázi (např. z Testcontaineru). */
export function setDb(db: Database): void {
  globalForDb.__skladDb = db;
}
