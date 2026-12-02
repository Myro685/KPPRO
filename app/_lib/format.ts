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
