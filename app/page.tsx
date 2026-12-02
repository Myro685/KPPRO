import Link from "next/link";
import type { ReactNode } from "react";
import { DataFooter, DecisionStrip, SignBand, TrendBars, type StripItem } from "@/app/_components/dashboard";
import { Alert, ArrowRight, Check, Chevron, Pictogram } from "@/app/_components/icons";
import { ButtonLink, Card, Empty, HealthBadge, MoreLink, PageHeader, Table } from "@/app/_components/ui";
import { formatDate, formatMoneyWhole, formatMonth, formatPercentChange, plural } from "@/app/_lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/domain/order";
import { percentChange } from "@/lib/domain/period";
import { getDashboard } from "@/lib/services/reportService";

const DAY = 24 * 60 * 60 * 1000;
/** Cíl z rozhovoru s klientem: objednávka má odejít do dvou dnů. */
const SHIP_TARGET_DAYS = 2;

export default async function DashboardPage() {
  const { generatedAt, reorder, outOfStock, waiting, trend, thisMonth, lastMonth, counts } = await getDashboard();

  const waitingCount = counts.NEW + counts.PAID;
  const daysWaiting = (d: Date) => Math.floor((generatedAt.getTime() - d.getTime()) / DAY);
  const waitedText = (d: Date) => {
    const days = daysWaiting(d);
    return days === 0 ? "čeká od dneška" : `čeká ${plural(days, "den", "dny", "dní")}`;
  };
  // Jako další se balí nejstarší zaplacená; když žádná není, nejstarší nová (dobírka).
  const next = waiting.find((o) => o.status === "PAID") ?? waiting[0];
  const after = waiting.filter((o) => o !== next);
  const nextLate = next ? daysWaiting(next.createdAt) > SHIP_TARGET_DAYS : false;

  const revenueChange = percentChange(thisMonth.revenue, lastMonth.revenue);
  const thisMonthName = formatMonth(thisMonth.month).split(" ")[0];
  const lastMonthName = formatMonth(lastMonth.month).split(" ")[0];
  const best = trend.reduce((a, b) => (b.revenue > a.revenue ? b : a));
  // Kolik měsíců po sobě obrat rostl (končí aktuálním měsícem) – titulek grafu jako zjištění.
  let growing = 0;
  while (growing < trend.length - 1 && trend[trend.length - 1 - growing].revenue > trend[trend.length - 2 - growing].revenue) growing++;
  const trendTitle = growing >= 2 ? `Obrat roste ${plural(growing, "měsíc", "měsíce", "měsíců")} v řadě` : `Nejsilnější měsíc: ${formatMonth(best.month)}`;

  const strip: StripItem[] = [
    {
      href: after[0] ? `/objednavky/${after[0].id}` : "/objednavky",
      label: "Potom na řadě",
      value: after[0] ? `#${after[0].id} ${after[0].customerName.split(" ").at(-1)}` : "nic dalšího",
      note: `${plural(waitingCount, "objednávka čeká", "objednávky čekají", "objednávek čeká")} celkem`,
    },
    {
      href: "#doobjednat",
      label: "Pod minimem",
      value: plural(reorder.length, "produkt", "produkty", "produktů"),
      note: outOfStock > 0 ? `z toho ${outOfStock} vyprodáno` : reorder.length > 0 ? "nic nevyprodáno · cíl 0" : "cíl 0 splněn",
      tone: outOfStock > 0 ? "bad" : reorder.length > 0 ? "warn" : "good",
    },
    {
      href: "/reporty",
      label: `Obrat ${thisMonthName}`,
      value: formatMoneyWhole(thisMonth.revenue),
      note: revenueChange === null ? "minulý měsíc bez obratu" : `${formatPercentChange(revenueChange)} proti celému ${lastMonthName}u`,
      tone: revenueChange !== null && revenueChange >= 0 ? "good" : "neutral",
      trend: revenueChange === null ? undefined : revenueChange >= 0 ? "up" : "down",
    },
  ];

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
        Stav k {formatDate(generatedAt)}. Obrat za {formatMonth(thisMonth.month)} se ještě počítá.
      </PageHeader>

      <section aria-label="Co udělat jako další" className="mb-8">
        {next ? (
          <SignBand
            href={`/objednavky/${next.id}`}
            pictogram={<Pictogram size="lg"><ArrowRight /></Pictogram>}
            lead="Zabalit"
            title={next.customerName}
            detail={
              <span className="inline-flex flex-wrap items-center gap-x-2">
                <b>{ORDER_STATUS_LABELS[next.status]}</b>
                {next.status === "NEW" && <span>(jen na dobírku)</span>}
                <span aria-hidden="true">·</span>
                <span>{plural(next.itemCount, "položka", "položky", "položek")}, {formatMoneyWhole(next.total)}</span>
                <span aria-hidden="true">·</span>
                <span className={`inline-flex items-center gap-1 ${nextLate ? "font-bold" : ""}`}>
                  {nextLate && <Alert className="size-4" />}
                  {waitedText(next.createdAt)}
                  {nextLate && `, cíl ${SHIP_TARGET_DAYS} dny`}
                </span>
              </span>
            }
            number={`#${next.id}`}
          />
        ) : (
          <SignBand
            href="/objednavky"
            pictogram={<Pictogram size="lg"><Check /></Pictogram>}
            lead="Expedice:"
            title="všechno je odesláno"
            detail="Žádná objednávka nečeká. Nová se tu objeví, jakmile přijde."
            number="0"
          />
        )}
        <DecisionStrip items={strip} />
      </section>

      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Card title={trendTitle} actions={<MoreLink href="/reporty">Obrat po kategoriích</MoreLink>}>
            <Subtitle>
              Expedované objednávky za posledních {trend.length} měsíců.{" "}
              <b className="text-primary-ink">Modře</b> {thisMonthName}, který ještě běží.
            </Subtitle>
            <TrendBars data={trend} />
          </Card>
        </div>

        {/* Fronta jako odletová tabule: černý panel, čísla objednávek žlutě jako čísla letů. */}
        <section className="min-w-0 rounded-xs bg-ink p-5 text-white" aria-labelledby="fronta">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="fronta" className="text-xl leading-snug font-bold">Fronta k expedici</h2>
            <Link href="/objednavky" className="inline-flex items-center gap-1 text-sm font-bold text-white underline-offset-4 hover:underline">
              Všechny <Chevron className="size-3.5" />
            </Link>
          </div>
          <p className="-mt-1 mb-3 text-sm text-neutral-300">Od nejstarší. Nová bez platby jde odeslat jen na dobírku.</p>
          {waiting.length === 0 ? (
            <p className="py-8 text-center text-neutral-300">Fronta je prázdná.</p>
          ) : (
            <ol className="-mx-2 border-t border-frame">
              {waiting.map((o) => {
                const late = daysWaiting(o.createdAt) > SHIP_TARGET_DAYS;
                return (
                  <li key={o.id} className="border-b border-frame">
                    <Link
                      href={`/objednavky/${o.id}`}
                      className={`group grid grid-cols-[3.25rem_1fr_auto] items-center gap-x-3 px-2 py-2.5 hover:bg-frame ${o === next ? "bg-frame" : ""}`}
                    >
                      <span className="text-xl font-bold tracking-[-0.01em] text-sign">#{o.id}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-bold">{o.customerName}</span>
                        <span className={`flex items-center gap-1 text-sm ${late ? "font-bold text-warn-on-dark" : "text-neutral-300"}`}>
                          {late && <Alert className="size-3.5" />}
                          {waitedText(o.createdAt)} · {formatMoneyWhole(o.total)}
                        </span>
                      </span>
                      <span className="text-right text-sm font-bold whitespace-nowrap">
                        {o.status === "PAID" ? "připravit" : "čeká na platbu"}
                        <span className="block text-xs font-normal text-neutral-300">{ORDER_STATUS_LABELS[o.status]}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>

      <div id="doobjednat" className="scroll-mt-6">
        <Card
          title={
            reorder.length === 0
              ? "Všechny produkty jsou nad minimem"
              : `Doobjednat: ${plural(reorder.length, "produkt", "produkty", "produktů")}${outOfStock ? `, ${outOfStock} vyprodáno` : ""}`
          }
          actions={<MoreLink href="/sklad">Zásoby po skladech</MoreLink>}
        >
          <Subtitle>Volné množství je na skladě minus rezervace, sečtené za Hradec i garáž.</Subtitle>
          {reorder.length === 0 ? (
            <Empty>Není co doobjednávat.</Empty>
          ) : (
            <Table>
              <thead>
                <tr>
                  <th>Produkt</th>
                  <th className="text-right">Volné</th>
                  <th className="hidden text-right sm:table-cell">Minimum</th>
                  <th className="text-right">Chybí</th>
                  <th className="hidden sm:table-cell">Stav</th>
                </tr>
              </thead>
              <tbody>
                {reorder.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/produkty/${p.id}`} className="font-bold hover:underline">{p.name}</Link>
                      <div className="text-sm text-neutral-700">
                        {p.code}
                        {p.health === "OUT" && <b className="ml-2 text-bad-ink sm:hidden">vyprodáno</b>}
                      </div>
                    </td>
                    <td className={`text-right text-lg font-bold ${p.health === "OUT" ? "text-bad-ink" : ""}`}>{p.free}</td>
                    <td className="hidden text-right text-neutral-700 sm:table-cell">{p.minStock}</td>
                    <td className="text-right text-lg font-bold">{p.missing} ks</td>
                    <td className="hidden sm:table-cell"><HealthBadge health={p.health} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </div>

      <DataFooter generatedAt={generatedAt}>Obrat = expedované objednávky v prodejních cenách.</DataFooter>
    </>
  );
}

function Subtitle({ children }: { children: ReactNode }) {
  return <p className="-mt-1 mb-4 text-sm text-neutral-700">{children}</p>;
}
