import { BusinessRuleError } from "./errors";

export const MOVEMENT_TYPE_LABELS = {
  RECEIPT: "Příjem",
  ISSUE: "Výdej k objednávce",
  TRANSFER_OUT: "Přesun – odchod",
  TRANSFER_IN: "Přesun – příchod",
  INVENTORY: "Inventura",
} as const;

export type MovementType = keyof typeof MOVEMENT_TYPE_LABELS;

export function assertPositiveQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new BusinessRuleError("Množství musí být kladné celé číslo.");
  }
}

/**
 * Inventura (Rozhodnutí 3 v README): záporný stav je zakázaný, rozdíl mezi evidencí
 * a skutečností se srovná inventurou. Vrací změnu, kterou je potřeba zapsat do knihy pohybů.
 */
export function inventoryDifference(
  stock: { quantity: number; reserved: number },
  counted: number,
): number {
  if (!Number.isInteger(counted) || counted < 0) {
    throw new BusinessRuleError("Napočítaný stav musí být nezáporné celé číslo.");
  }
  if (counted < stock.reserved) {
    throw new BusinessRuleError(
      `Napočítaný stav (${counted} ks) je nižší než množství rezervované objednávkami (${stock.reserved} ks). ` +
        "Nejdřív upravte nebo zrušte dotčené objednávky.",
    );
  }
  return counted - stock.quantity;
}

/** Přesun mezi sklady smí vzít jen volné (nerezervované) zboží. */
export function assertTransfer(
  fromWarehouseId: number,
  toWarehouseId: number,
  quantity: number,
  source: { quantity: number; reserved: number },
): void {
  if (fromWarehouseId === toWarehouseId) {
    throw new BusinessRuleError("Zdrojový a cílový sklad musí být různé.");
  }
  assertPositiveQuantity(quantity);
  const free = source.quantity - source.reserved;
  if (quantity > free) {
    throw new BusinessRuleError(
      `Ze skladu lze přesunout nejvýš ${free} ks (zbytek je rezervovaný nebo chybí).`,
    );
  }
}

export type StockHealth = "OUT" | "LOW" | "OK";

/** Barevné hlídání „co hoří“: OUT = nic volného, LOW = pod minimem. */
export function stockHealth(totalFree: number, minStock: number): StockHealth {
  if (totalFree <= 0) return "OUT";
  if (totalFree < minStock) return "LOW";
  return "OK";
}
