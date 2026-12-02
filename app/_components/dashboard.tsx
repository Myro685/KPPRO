import Link from "next/link";
import type { ReactNode } from "react";
import { formatDateTime, formatMoneyCompact, formatMoneyWhole, formatMonth, formatMonthShort } from "@/app/_lib/format";

type Tone = "neutral" | "primary" | "good" | "warn" | "bad";

/** Barevný proužek vlevo nese stav, zbytek karty zůstává neutrální. */
const stripe: Record<Tone, string> = {
  neutral: "border-l-stone-300",
  primary: "border-l-primary",
  good: "border-l-good",
  warn: "border-l-warn",
  bad: "border-l-bad",
};
const ink: Record<Tone, string> = {
  neutral: "text-stone-600",
  primary: "text-primary-ink",
  good: "text-good-ink",
  warn: "text-warn-ink",
  bad: "text-bad-ink",
};

/** Ukazatel (KPI): hodnota + kontext + srovnání s cílem nebo minulým obdobím. */
export function Kpi({
  label,
  value,
  href,
  detail,
  comparison,
  tone = "neutral",
  comparisonTone = "neutral",
  hero,
}: {
  label: string;
  value: string;
  href: string;
  detail?: string;
  comparison?: string;
  tone?: Tone;
  comparisonTone?: Tone;
  hero?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block h-full rounded-lg border border-l-4 border-stone-200 bg-white p-4 shadow-sm transition hover:shadow-md ${stripe[tone]}`}
    >
      <div className="text-sm font-medium text-stone-600">{label}</div>
      <div className={`mt-1 font-bold tracking-tight text-stone-900 ${hero ? "text-4xl" : "text-2xl"}`}>{value}</div>
      {detail && <div className="mt-1 text-sm text-stone-600">{detail}</div>}
      {comparison && <div className={`mt-2 text-xs font-medium ${ink[comparisonTone]}`}>{comparison}</div>}
    </Link>
  );
}

/**
 * Sloupcový graf obratu po měsících. Hodnoty jsou napsané přímo nad sloupci, takže
 * není potřeba osa ani legenda. Aktuální měsíc je modrý, historie šedá.
 */
export function TrendBars({ data }: { data: { month: string; revenue: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const current = data.length - 1;
  return (
    <figure>
      <div
        className="flex h-48 items-end gap-2 border-b border-stone-200 sm:gap-4"
        role="img"
        aria-label={data.map((d) => `${formatMonth(d.month)}: ${formatMoneyWhole(d.revenue)}`).join(", ")}
      >
        {data.map((d, i) => (
          <div key={d.month} className="flex h-full flex-1 flex-col justify-end">
            <div className={`mb-1 text-center text-xs ${i === current ? "font-semibold text-primary-ink" : "text-stone-600"}`}>
              {d.revenue > 0 ? formatMoneyCompact(d.revenue) : "–"}
            </div>
            <div
              className={`rounded-t ${i === current ? "bg-primary" : "bg-stone-300"}`}
              style={{ height: `${(d.revenue / max) * 80}%`, minHeight: d.revenue > 0 ? 2 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2 sm:gap-4">
        {data.map((d, i) => (
          <div key={d.month} className={`flex-1 text-center text-xs ${i === current ? "font-semibold text-stone-900" : "text-stone-500"}`}>
            {formatMonthShort(d.month)}
          </div>
        ))}
      </div>
    </figure>
  );
}

/** Patička s původem dat a časem, ke kterému čísla platí. */
export function DataFooter({ generatedAt, children }: { generatedAt: Date; children?: ReactNode }) {
  return (
    <p className="mt-6 text-xs text-stone-500">
      Data k {formatDateTime(generatedAt)} · zdroj: databáze skladu{children && <> · {children}</>}
    </p>
  );
}
