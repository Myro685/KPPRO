const czk = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK" });
const dateTime = new Intl.DateTimeFormat("cs-CZ", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Prague",
});
const date = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Prague" });

export const formatMoney = (value: number) => czk.format(value);
export const formatDateTime = (value: Date | null | undefined) => (value ? dateTime.format(value) : "–");
export const formatDate = (value: Date | null | undefined) => (value ? date.format(value) : "–");

export function formatChange(n: number) {
  return n > 0 ? `+${n}` : String(n);
}

/** Číslo z query stringu (?id=5), nebo undefined. */
export function numberParam(value: string | string[] | undefined): number | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v) return undefined;
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

export function stringParam(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v?.trim() || undefined;
}

const czkWhole = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 });
const czkCompact = new Intl.NumberFormat("cs-CZ", { notation: "compact", maximumFractionDigits: 1 });
const monthLong = new Intl.DateTimeFormat("cs-CZ", { month: "long", year: "numeric", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat("cs-CZ", { month: "short", timeZone: "UTC" });

/** Celé koruny pro KPI – haléře na přehledu jen ruší. */
export const formatMoneyWhole = (value: number) => czkWhole.format(Math.round(value));
/** Krátký zápis do grafu: 12,4 tis. (měnu doplní graf, na mobilu ji vynechá). */
export const formatMoneyCompact = (value: number) => czkCompact.format(value);

const monthDate = (key: string) => new Date(`${key}-15T00:00:00Z`);
/** "2026-12" → "prosinec 2026" */
export const formatMonth = (key: string) => monthLong.format(monthDate(key));
/** "2026-12" → "pro" */
export const formatMonthShort = (key: string) => monthShort.format(monthDate(key)).replace(".", "");

/** Změna v procentech se znaménkem: "+12 %" / "−5 %". Směr kreslí ikona TrendMark. */
export function formatPercentChange(pct: number) {
  return `${pct >= 0 ? "+" : "−"}${Math.abs(Math.round(pct))} %`;
}

/** České tvary podle počtu: plural(5, "produkt", "produkty", "produktů") → "5 produktů". */
export function plural(n: number, one: string, few: string, many: string) {
  return `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
}
