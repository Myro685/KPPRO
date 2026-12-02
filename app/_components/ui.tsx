import Link from "next/link";
import type { ReactNode } from "react";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/domain/order";
import type { StockHealth } from "@/lib/domain/stock";

export function PageHeader({ title, actions, children }: { title: string; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">{title}</h1>
        {children && <div className="mt-1 text-sm text-stone-600">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" }) {
  const styles =
    variant === "primary"
      ? "bg-amber-700 text-white hover:bg-amber-800"
      : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50";
  return (
    <Link href={href} className={`inline-block rounded-md px-4 py-2 text-sm font-medium ${styles}`}>
      {children}
    </Link>
  );
}

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      {(title || actions) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-lg font-semibold text-stone-900">{title}</h2>}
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
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2 [&_th]:font-medium [&_th]:text-stone-600 [&_thead]:border-b [&_thead]:border-stone-200 [&_tbody_tr]:border-b [&_tbody_tr]:border-stone-100">
        {children}
      </table>
    </div>
  );
}

const statusStyles: Record<OrderStatus, string> = {
  NEW: "bg-sky-100 text-sky-800",
  PAID: "bg-indigo-100 text-indigo-800",
  SHIPPED: "bg-green-100 text-green-800",
  CANCELLED: "bg-stone-200 text-stone-700",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

const healthStyles: Record<StockHealth, { cls: string; label: string }> = {
  OUT: { cls: "bg-red-100 text-red-800", label: "Vyprodáno" },
  LOW: { cls: "bg-amber-100 text-amber-800", label: "Pod minimem" },
  OK: { cls: "bg-green-100 text-green-800", label: "V pořádku" },
};

export function HealthBadge({ health }: { health: StockHealth }) {
  const s = healthStyles[health];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${s.cls}`}>{s.label}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-stone-500">{children}</p>;
}
