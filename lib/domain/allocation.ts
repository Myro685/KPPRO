import { BusinessRuleError } from "./errors";

/** Stav jednoho produktu na jednom skladě z pohledu rozdělování objednávky. */
export interface WarehouseStock {
  warehouseId: number;
  /** Nižší číslo = preferovaný sklad. */
  priority: number;
  quantity: number;
  reserved: number;
}

export interface Allocation {
  warehouseId: number;
  quantity: number;
}

/** Volné množství = fyzický stav minus to, co už drží rozpracované objednávky. */
export function available(stock: Pick<WarehouseStock, "quantity" | "reserved">): number {
  return Math.max(0, stock.quantity - stock.reserved);
}

export function totalAvailable(stocks: WarehouseStock[]): number {
  return stocks.reduce((sum, s) => sum + available(s), 0);
}

/**
 * Rozhodne, ze kterých skladů se položka objednávky vezme (Rozhodnutí 1 v README).
 *
 *  1. Pokud ji celou pokryje jeden sklad, vezme se z nejpreferovanějšího takového skladu
 *     (jedna zásilka, jedno poštovné).
 *  2. Jinak se položka rozdělí: bere se postupně ze skladů podle priority.
 *
 * Vrací null, pokud volné zásoby na všech skladech dohromady nestačí.
 */
export function allocate(requested: number, stocks: WarehouseStock[]): Allocation[] | null {
  if (!Number.isInteger(requested) || requested <= 0) {
    throw new BusinessRuleError("Množství musí být kladné celé číslo.");
  }
  const byPriority = [...stocks].sort(
    (a, b) => a.priority - b.priority || a.warehouseId - b.warehouseId,
  );

  const single = byPriority.find((s) => available(s) >= requested);
  if (single) {
    return [{ warehouseId: single.warehouseId, quantity: requested }];
  }

  if (totalAvailable(byPriority) < requested) {
    return null;
  }

  const result: Allocation[] = [];
  let remaining = requested;
  for (const stock of byPriority) {
    if (remaining === 0) break;
    const take = Math.min(available(stock), remaining);
    if (take > 0) {
      result.push({ warehouseId: stock.warehouseId, quantity: take });
      remaining -= take;
    }
  }
  return result;
}

/**
 * Při snížení množství položky rozhodne, ze kterých skladů se rezervace uvolní.
 * Uvolňuje se nejdřív z nejméně preferovaného skladu, aby objednávka zůstala co nejvíc
 * pohromadě v hlavním skladu.
 */
export function planRelease(
  allocations: (Allocation & { priority: number })[],
  amount: number,
): Allocation[] {
  const total = allocations.reduce((sum, a) => sum + a.quantity, 0);
  if (amount <= 0 || amount > total) {
    throw new BusinessRuleError("Nelze uvolnit víc, než je u položky rezervováno.");
  }
  const leastPreferredFirst = [...allocations].sort(
    (a, b) => b.priority - a.priority || b.warehouseId - a.warehouseId,
  );
  const result: Allocation[] = [];
  let remaining = amount;
  for (const a of leastPreferredFirst) {
    if (remaining === 0) break;
    const take = Math.min(a.quantity, remaining);
    result.push({ warehouseId: a.warehouseId, quantity: take });
    remaining -= take;
  }
  return result;
}
