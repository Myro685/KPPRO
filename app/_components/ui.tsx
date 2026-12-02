import Link from "next/link";
import type { ReactNode } from "react";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/domain/order";
import type { StockHealth } from "@/lib/domain/stock";
import { Alert, ArrowRight, Check, Chevron } from "./icons";

export function PageHeader({ title, actions, children }: { title: string; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[2rem] leading-tight font-bold tracking-[-0.02em] text-balance text-ink">{title}</h1>
        {children && <div className="mt-1 max-w-[70ch] text-[0.95rem] text-neutral-700">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Tlačítkové třídy sdílené odkazy i formuláři. Primární = černý panel s šipkou. */
export const buttonStyles = {
  primary: "bg-ink text-white hover:bg-frame [&_svg]:text-sign",
  secondary: "border-[1.5px] border-ink bg-white text-ink hover:bg-neutral-100",
  danger: "bg-bad text-white hover:bg-bad-ink",
  /** Ničivá akce mimo ceduli: nesmí soupeřit s hlavním směrem. */
  dangerQuiet: "border-[1.5px] border-bad-ink bg-white text-bad-ink hover:bg-bad/10",
} as const;
export type ButtonVariant = keyof typeof buttonStyles;
export const buttonBase =
  "inline-flex min-h-10 items-center gap-2 rounded-xs px-4 py-2 text-[0.95rem] font-bold transition-colors disabled:cursor-wait disabled:opacity-60";

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" }) {
  return (
    <Link href={href} className={`${buttonBase} ${buttonStyles[variant]}`}>
      {children}
      {variant === "primary" ? <ArrowRight className="size-4" /> : <Chevron className="size-4" />}
    </Link>
  );
}

/** Odkaz „dál“ v záhlaví bloku. */
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-bold text-ink underline-offset-4 hover:underline">
      {children}
      <Chevron className="size-3.5" />
    </Link>
  );
}

const cardWidths = { full: "", form: "max-w-2xl", wideForm: "max-w-3xl" } as const;

/** Bílá informační plocha v černém rámu. Formuláře dostanou šířku podle obsahu. */
export function Card({
  title,
  children,
  actions,
  width = "full",
}: {
  title?: string;
  children: ReactNode;
  actions?: ReactNode;
  width?: keyof typeof cardWidths;
}) {
  return (
    <section className={`min-w-0 rounded-xs border-[1.5px] border-ink bg-white p-5 ${cardWidths[width]}`}>
      {(title || actions) && (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          {title && <h2 className="text-xl leading-snug font-bold text-ink">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Tabulka se svislým posunem na úzkých displejích (mobil ve skladu). */
export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="min-w-full text-left text-[0.95rem] [&_td]:px-3 [&_td]:py-2.5 [&_td:first-child]:pl-0 [&_th]:px-3 [&_th]:pt-1 [&_th]:pb-2 [&_th]:text-[0.8rem] [&_th]:font-bold [&_th]:text-neutral-700 [&_th:first-child]:pl-0 [&_thead]:border-b-2 [&_thead]:border-ink [&_tbody_tr]:border-b [&_tbody_tr]:border-neutral-200 [&_tbody_tr:hover]:bg-neutral-50">
        {children}
      </table>
    </div>
  );
}

const statusStyles: Record<OrderStatus, string> = {
  NEW: "border-[1.5px] border-primary-ink text-primary-ink",
  PAID: "bg-ink text-white",
  SHIPPED: "bg-good-ink text-white",
  CANCELLED: "bg-neutral-200 text-neutral-700 line-through decoration-1",
};

/** Stav objednávky. Zaplacená = připravená k odeslání, proto nejtmavší. */
export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-xs px-2 py-0.5 text-[0.8rem] font-bold whitespace-nowrap ${statusStyles[status]}`}>
      {status === "SHIPPED" && <Check className="size-3.5" />}
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

const healthStyles: Record<StockHealth, { cls: string; label: string }> = {
  OUT: { cls: "bg-bad text-white", label: "Vyprodáno" },
  LOW: { cls: "bg-warn/20 text-warn-ink", label: "Pod minimem" },
  OK: { cls: "text-good-ink", label: "V pořádku" },
};

export function HealthBadge({ health }: { health: StockHealth }) {
  const s = healthStyles[health];
  return (
    <span className={`inline-flex items-center gap-1 rounded-xs px-2 py-0.5 text-[0.8rem] font-bold whitespace-nowrap ${s.cls}`}>
      {health === "OK" ? <Check className="size-3.5" /> : <Alert className="size-3.5" />}
      {s.label}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-8 text-center text-[0.95rem] text-neutral-600">{children}</p>;
}
