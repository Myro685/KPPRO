/**
 * Práce s měsíci ve formátu "YYYY-MM". Měsíc se vždy určuje v pražském čase –
 * server (Docker) běží v UTC a bez toho by se půlnoc na přelomu měsíce počítala špatně.
 */

const pragueMonth = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Prague", year: "numeric", month: "2-digit" });

export function monthKey(date: Date): string {
  return pragueMonth.format(date).slice(0, 7);
}

export function shiftMonth(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const index = y * 12 + (m - 1) + delta;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

/** Posledních `count` měsíců končících měsícem `last`, od nejstaršího. */
export function lastMonths(last: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => shiftMonth(last, i - count + 1));
}

/** Procentní změna proti předchozímu období; null, když není s čím srovnávat. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}
