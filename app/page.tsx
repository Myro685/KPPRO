import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink, Card, Empty, HealthBadge, PageHeader, StatusBadge, Table } from "@/app/_components/ui";
import { DataFooter, Kpi, TrendBars } from "@/app/_components/dashboard";
import {
  formatDate,
  formatMoneyWhole,
  formatMonth,
  formatPercentChange,
  plural,
} from "@/app/_lib/format";
import { percentChange } from "@/lib/domain/period";
import { getDashboard } from "@/lib/services/reportService";

const DAY = 24 * 60 * 60 * 1000;
/** Cíl z rozhovoru s klientem: objednávka má odejít do dvou dnů. */
const SHIP_TARGET_DAYS = 2;

export default async function DashboardPage() {
  const { generatedAt, reorder, outOfStock, waiting, trend, thisMonth, lastMonth, counts } = await getDashboard();

  const waitingCount = counts.NEW + counts.PAID;
  const daysWaiting = (d: Date) => Math.floor((generatedAt.getTime() - d.getTime()) / DAY);
  const oldestDays = waiting.length ? daysWaiting(waiting[0].createdAt) : 0;
  const revenueChange = percentChange(thisMonth.revenue, lastMonth.revenue);
  const shippedChange = thisMonth.orderCount - lastMonth.orderCount;
  const lastMonthName = formatMonth(lastMonth.month).split(" ")[0];
  const best = trend.reduce((a, b) => (b.revenue > a.revenue ? b : a));
  // Kolik měsíců po sobě obrat rostl (končí aktuálním měsícem) – titulek grafu jako zjištění.
  let growing = 0;
  while (growing < trend.length - 1 && trend[trend.length - 1 - growing].revenue > trend[trend.length - 2 - growing].revenue) growing++;
  const trendTitle = growing >= 2 ? `Obrat roste ${plural(growing, "měsíc", "měsíce", "měsíců")} v řadě` : `Nejsilnější měsíc: ${formatMonth(best.month)}`;

  return (
    <>
      <PageHeader
        title="Přehled skladu"
        actions={
          <>
            <ButtonLink href="/objednavky/nova">Nová objednávka</ButtonLink>
            <ButtonLink href="/sklad/prijem" variant="secondary">Příjem zboží</ButtonLink>
          </>
        }
      >
        Stav k {formatDate(generatedAt)} · obrat za {formatMonth(thisMonth.month)} (měsíc ještě běží)
      </PageHeader>

      {/* 1. řádek: hlavní čísla. Nejdůležitější (co je potřeba odeslat) vlevo nahoře. */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <Kpi
          hero
          label="Čeká na expedici"
          value={String(waitingCount)}
          href="/objednavky?stav=PAID"
          tone={oldestDays > SHIP_TARGET_DAYS ? "warn" : waitingCount > 0 ? "primary" : "good"}
          detail={`${counts.PAID} zaplaceno, ${counts.NEW} nových`}
          comparison={
            waitingCount === 0
              ? "vše odesláno"
              : `${oldestDays === 0 ? "nejstarší je z dneška" : `nejstarší čeká ${plural(oldestDays, "den", "dny", "dní")}`} · cíl do ${SHIP_TARGET_DAYS} dnů`
          }
          comparisonTone={oldestDays > SHIP_TARGET_DAYS ? "warn" : "neutral"}
        />
        <Kpi
          label="Pod minimální zásobou"
          value={String(reorder.length)}
          href="/sklad"
          tone={outOfStock > 0 ? "bad" : reorder.length > 0 ? "warn" : "good"}
          detail={outOfStock > 0 ? `z toho ${outOfStock} vyprodáno` : "nic není vyprodané"}
          comparison="cíl: 0 produktů"
          comparisonTone={outOfStock > 0 ? "bad" : "neutral"}
        />
        <Kpi
          label="Obrat tento měsíc"
          value={formatMoneyWhole(thisMonth.revenue)}
          href="/reporty"
          tone="neutral"
          detail={`${lastMonthName}: ${formatMoneyWhole(lastMonth.revenue)}`}
          comparison={revenueChange === null ? "minulý měsíc bez obratu" : `${formatPercentChange(revenueChange)} proti celému minulému měsíci`}
          comparisonTone={revenueChange !== null && revenueChange >= 0 ? "good" : "neutral"}
        />
        {/* Na mobilu jen tři nejdůležitější čísla. */}
        <div className="hidden lg:block">
          <Kpi
            label="Expedováno tento měsíc"
            value={plural(thisMonth.orderCount, "objednávka", "objednávky", "objednávek")}
            href="/objednavky?stav=SHIPPED"
            tone="neutral"
            detail={`${lastMonthName}: ${lastMonth.orderCount}`}
            comparison={`${shippedChange >= 0 ? "▲" : "▼"} ${Math.abs(shippedChange)} proti minulému měsíci`}
            comparisonTone={shippedChange >= 0 ? "good" : "neutral"}
          />
        </div>
      </div>

      {/* 2. řádek: hlavní graf + fronta k vyřízení. */}
      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title={trendTitle}>
            <Subtitle>
              Obrat expedovaných objednávek za posledních {trend.length} měsíců.{" "}
              <span className="text-primary-ink">Modře</span> aktuální, zatím neúplný měsíc.
            </Subtitle>
            <TrendBars data={trend} />
          </Card>
        </div>

        <Card
          title={waitingCount === 0 ? "Vše je odesláno" : `${plural(waitingCount, "objednávka čeká", "objednávky čekají", "objednávek čeká")}`}
          actions={<Link href="/objednavky" className="text-sm text-primary-ink hover:underline">Všechny</Link>}
        >
          <Subtitle>Od nejstarší. Nezaplacené jdou odeslat jen na dobírku.</Subtitle>
          {waiting.length === 0 ? (
            <Empty>Nic nečeká na expedici.</Empty>
          ) : (
            <ul className="divide-y divide-stone-100">
              {waiting.map((o) => {
                const days = daysWaiting(o.createdAt);
                return (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div className="min-w-0">
                      <Link href={`/objednavky/${o.id}`} className="font-medium hover:underline">
                        #{o.id} {o.customerName}
                      </Link>
                      <div className={`text-xs ${days > SHIP_TARGET_DAYS ? "font-semibold text-warn-ink" : "text-stone-500"}`}>
                        {days === 0 ? "dnes" : `čeká ${plural(days, "den", "dny", "dní")}`} · {formatMoneyWhole(o.total)}
                      </div>
                    </div>
                    <StatusBadge status={o.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* 3. řádek: detail. */}
      <Card
        title={
          reorder.length === 0
            ? "Všechny produkty jsou nad minimem"
            : `${plural(reorder.length, "produkt", "produkty", "produktů")} pod minimem${outOfStock ? `, ${outOfStock} vyprodáno` : ""}`
        }
        actions={<Link href="/sklad" className="text-sm text-primary-ink hover:underline">Zásoby po skladech</Link>}
      >
        <Subtitle>Co doobjednat u výrobce. Počítá se volné množství (na skladě minus rezervace) v obou skladech.</Subtitle>
        {reorder.length === 0 ? (
          <Empty>Není co doobjednávat.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Produkt</th>
                <th className="text-right">Volné</th>
                <th className="text-right">Minimum</th>
                <th className="text-right">Doobjednat</th>
                <th>Stav</th>
              </tr>
            </thead>
            <tbody>
              {reorder.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/produkty/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                    <div className="font-mono text-xs text-stone-500">{p.code}</div>
                  </td>
                  <td className={`text-right ${p.health === "OUT" ? "font-semibold text-bad-ink" : ""}`}>{p.free}</td>
                  <td className="text-right text-stone-500">{p.minStock}</td>
                  <td className="text-right font-semibold">{p.missing} ks</td>
                  <td><HealthBadge health={p.health} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <DataFooter generatedAt={generatedAt}>Obrat = expedované objednávky v prodejních cenách.</DataFooter>
    </>
  );
}

function Subtitle({ children }: { children: ReactNode }) {
  return <p className="-mt-2 mb-3 text-sm text-stone-500">{children}</p>;
}
