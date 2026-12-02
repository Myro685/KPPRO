import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres";
import type { PgDatabase } from "drizzle-orm/pg-core";
import { getDb } from "@/lib/db/client";
import type * as schema from "@/lib/db/schema";

/**
 * Cokoli, nad čím jde spustit dotaz: celá databáze, nebo běžící transakce.
 * Funkce repozitářů ho berou jako první parametr, takže je služba může volat
 * uvnitř jedné transakce.
 */
export type Executor = PgDatabase<NodePgQueryResultHKT, typeof schema>;

/** Výchozí připojení pro čtení mimo transakci. */
export function db(): Executor {
  return getDb();
}

/**
 * Spustí funkci v jedné databázové transakci. Když funkce vyhodí chybu,
 * všechny změny se vrátí – sklad tak nikdy nezůstane v polovičatém stavu.
 */
export function runInTransaction<T>(fn: (tx: Executor) => Promise<T>): Promise<T> {
  return getDb().transaction((tx) => fn(tx));
}
