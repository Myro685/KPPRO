import { BusinessRuleError } from "./errors";

export const ORDER_STATUSES = ["NEW", "PAID", "SHIPPED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Nová",
  PAID: "Zaplacená",
  SHIPPED: "Expedovaná",
  CANCELLED: "Zrušená",
};

/**
 * Povolené přechody stavů objednávky.
 *  - NEW -> SHIPPED je povolené kvůli platbě na dobírku.
 *  - Expedovaná ani zrušená objednávka se už nemění.
 */
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["PAID", "SHIPPED", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: [],
  CANCELLED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) {
    throw new BusinessRuleError(
      `Objednávku ve stavu „${ORDER_STATUS_LABELS[from]}“ nelze převést do stavu „${ORDER_STATUS_LABELS[to]}“.`,
    );
  }
}

/** Měnit položky jde jen do expedice, i po zaplacení (Rozhodnutí 5 v README). */
export function isEditable(status: OrderStatus): boolean {
  return status === "NEW" || status === "PAID";
}

export function assertEditable(status: OrderStatus): void {
  if (!isEditable(status)) {
    throw new BusinessRuleError(
      `Objednávku ve stavu „${ORDER_STATUS_LABELS[status]}“ už nelze upravovat.`,
    );
  }
}

export interface OrderLineInput {
  productId: number;
  quantity: number;
}

/**
 * Sloučí řádky se stejným produktem a zkontroluje množství.
 * Formulář může poslat tentýž produkt dvakrát; v objednávce ale bude jedna položka.
 */
export function normalizeOrderLines(lines: OrderLineInput[]): OrderLineInput[] {
  if (lines.length === 0) {
    throw new BusinessRuleError("Objednávka musí obsahovat alespoň jednu položku.");
  }
  const merged = new Map<number, number>();
  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new BusinessRuleError("Množství u každé položky musí být kladné celé číslo.");
    }
    merged.set(line.productId, (merged.get(line.productId) ?? 0) + line.quantity);
  }
  return [...merged.entries()]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => a.productId - b.productId);
}

export function orderTotal(items: { quantity: number; unitPrice: number }[]): number {
  const total = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  return Math.round(total * 100) / 100;
}
