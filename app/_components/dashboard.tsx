import Link from "next/link";
import type { ReactNode } from "react";
import { formatDateTime, formatMoneyCompact, formatMoneyWhole, formatMonth, formatMonthShort } from "@/app/_lib/format";
import { ArrowRight, TrendMark } from "./icons";

/**
 * Orientační cedule: jedna žlutá plocha na stránce, která říká, co udělat jako další.
 * Číslo vpravo má měřítko čísla brány – je to to, co člověk hledá očima.
 */
export function SignBand({
  href,
  pictogram,
  lead,
  title,
  detail,
  number,
}: {
  href: string;
  pictogram: ReactNode;
  lead: string;
  title: string;
  detail: ReactNode;
  number: string;
}) {
  return (
    <Link
      href={href}
      className="group grid items-center gap-x-6 gap-y-4 rounded-t-xs bg-sign p-5 text-ink transition-colors [grid-template-areas:'p_n''t_t'] hover:bg-sign-hover sm:grid-cols-[auto_1fr_auto] sm:p-7 sm:[grid-template-areas:'p_t_n']"
    >
      <span className="[grid-area:p]">{pictogram}</span>
      <span className="min-w-0 [grid-area:t]">
        {/* Jako „Gates D1–D57“: sloveso a cíl na jednom řádku, sloveso lehčím řezem. */}
        <span className="flap block text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-balance sm:text-[2.5rem]">
          <span className="font-normal">{lead}</span> {title}
        </span>
        <span className="mt-1 block text-base">{detail}</span>
      </span>
      <span className="flap text-right text-[4.5rem] leading-[0.85] font-bold tracking-[-0.04em] [grid-area:n] sm:text-[6rem]">{number}</span>
    </Link>
  );
}

type StripTone = "neutral" | "good" | "bad" | "warn";
const onDark: Record<StripTone, string> = {
  neutral: "text-neutral-300",
  good: "text-good-on-dark",
  bad: "text-bad-on-dark",
  warn: "text-warn-on-dark",
};

export interface StripItem {
  href: string;
  label: string;
  value: string;
  note: string;
  tone?: StripTone;
  trend?: "up" | "down";
}

/** Černý pás rozhodovacích bodů pod cedulí – kam jít potom. Tři body, šipka u hrany. */
export function DecisionStrip({ items, attached = true }: { items: StripItem[]; attached?: boolean }) {
  return (
    <div className={`grid gap-px overflow-hidden bg-frame sm:grid-cols-3 ${attached ? "rounded-b-xs" : "rounded-xs"}`}>
      {items.map((it) => (
        <Link
          key={it.label}
          href={it.href}
          className="group flex items-center justify-between gap-3 bg-ink py-4 pr-4 pl-5 text-white transition-colors hover:bg-frame"
        >
          <span className="min-w-0">
            <span className="block text-sm text-neutral-300">{it.label}</span>
            <span className="block text-2xl leading-tight font-bold tracking-[-0.01em]">{it.value}</span>
            <span className={`mt-0.5 flex items-center gap-1.5 text-sm ${onDark[it.tone ?? "neutral"]}`}>
              {it.trend && <TrendMark up={it.trend === "up"} />}
              {it.note}
            </span>
          </span>
          <ArrowRight className="size-6 shrink-0 text-white transition-transform group-hover:translate-x-1" />
        </Link>
      ))}
    </div>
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
        className="flex h-52 items-end gap-2 border-b-2 border-ink sm:gap-4"
        role="img"
        aria-label={data.map((d) => `${formatMonth(d.month)}: ${formatMoneyWhole(d.revenue)}`).join(", ")}
      >
        {data.map((d, i) => (
          <div key={d.month} className="flex h-full flex-1 flex-col justify-end">
            <div className={`mb-1 text-center text-xs whitespace-nowrap sm:text-sm ${i === current ? "font-bold text-primary-ink" : "text-neutral-700"}`}>
              {d.revenue > 0 ? (
                <>
                  {formatMoneyCompact(d.revenue)}
                  <span className="hidden sm:inline"> Kč</span>
                </>
              ) : (
                "–"
              )}
            </div>
            <div
              className={i === current ? "bg-primary" : "bg-neutral-400"}
              style={{ height: `${(d.revenue / max) * 78}%`, minHeight: d.revenue > 0 ? 2 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2 sm:gap-4">
        {data.map((d, i) => (
          <div key={d.month} className={`flex-1 text-center text-sm ${i === current ? "font-bold text-ink" : "text-neutral-700"}`}>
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
    <p className="mt-8 text-sm text-neutral-700">
      Data k {formatDateTime(generatedAt)} · zdroj: databáze skladu{children && <> · {children}</>}
    </p>
  );
}
