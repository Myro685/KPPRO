import { DataFooter, DecisionStrip } from "@/app/_components/dashboard";
import { inputClass } from "@/app/_components/fields";
import { TrendMark } from "@/app/_components/icons";
import { buttonBase, buttonStyles, Card, Empty, PageHeader, Table } from "@/app/_components/ui";
import { formatMoney, formatMoneyWhole, formatMonth, formatPercentChange, stringParam } from "@/app/_lib/format";
import { monthKey, percentChange, shiftMonth } from "@/lib/domain/period";
import { getMonthlyTurnover } from "@/lib/services/reportService";

function parseMonth(value: string | undefined): string {
  const match = value?.match(/^(\d{4})-(\d{2})$/);
  if (match && Number(match[2]) >= 1 && Number(match[2]) <= 12) return value!;
  return monthKey(new Date());
}

export default async function ReportsPage({ searchParams }: PageProps<"/reporty">) {
  const month = parseMonth(stringParam((await searchParams).mesic));
  const prevMonth = shiftMonth(month, -1);
  const [year, monthNo] = month.split("-").map(Number);
  const generatedAt = new Date();
  const { byCategory, total, prevTotal } = await getMonthlyTurnover(year, monthNo);
  const max = Math.max(1, ...byCategory.flatMap((r) => [r.revenue, r.prevRevenue]));
  const change = percentChange(total.revenue, prevTotal.revenue);
  const top = byCategory[0];
  const topShare = top && total.revenue > 0 ? Math.round((top.revenue / total.revenue) * 100) : 0;
  const isCurrent = month === monthKey(generatedAt);

  return (
    <>
      <PageHeader title={top ? `Nejvíc vydělává: ${top.categoryName}` : "Obrat po kategoriích"}>
        {top
          ? `${topShare} % obratu za ${formatMonth(month)}. Počítají se objednávky expedované v daném měsíci, za ceny, za které se prodalo.`
          : "Počítají se objednávky expedované ve zvoleném měsíci, za ceny, za které se prodalo."}
      </PageHeader>

      <form className="mb-6 flex flex-wrap items-end gap-3">
        <label className="text-sm font-bold text-ink">
          Měsíc
          <input type="month" name="mesic" defaultValue={month} className={`${inputClass} max-w-52`} />
        </label>
        <button className={`${buttonBase} ${buttonStyles.secondary}`}>Zobrazit</button>
        <span className="pb-2.5 text-sm text-neutral-700">
          {formatMonth(month)} ve srovnání s {formatMonth(prevMonth)}
          {isCurrent && ", měsíc ještě běží"}
        </span>
      </form>

      <div className="mb-8">
        <DecisionStrip
          attached={false}
          items={[
            {
              href: `/reporty?mesic=${prevMonth}`,
              label: `Obrat ${formatMonth(month)}`,
              value: formatMoneyWhole(total.revenue),
              note: change === null ? "předchozí měsíc bez obratu" : `${formatPercentChange(change)} proti ${formatMonth(prevMonth)}`,
              tone: change !== null && change >= 0 ? "good" : "neutral",
              trend: change === null ? undefined : change >= 0 ? "up" : "down",
            },
            {
              href: "/objednavky?stav=SHIPPED",
              label: "Expedovaných objednávek",
              value: String(total.orderCount),
              note: `${formatMonth(prevMonth)}: ${prevTotal.orderCount}`,
            },
            {
              href: "/objednavky?stav=SHIPPED",
              label: "Průměrná objednávka",
              value: total.orderCount > 0 ? formatMoneyWhole(total.revenue / total.orderCount) : "–",
              note:
                prevTotal.orderCount > 0
                  ? `${formatMonth(prevMonth)}: ${formatMoneyWhole(prevTotal.revenue / prevTotal.orderCount)}`
                  : "předchozí měsíc bez objednávek",
            },
          ]}
        />
      </div>

      <Card title="Obrat podle kategorií">
        <p className="-mt-1 mb-4 flex flex-wrap items-center gap-5 text-sm text-neutral-700">
          <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-5 bg-primary" /> <b className="text-ink">{formatMonth(month)}</b></span>
          <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-5 bg-neutral-400" /> {formatMonth(prevMonth)}</span>
        </p>
        {byCategory.length === 0 ? (
          <Empty>V tomto měsíci nebylo nic expedováno.</Empty>
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <th>Kategorie</th>
                  <th className="w-1/3 min-w-32"></th>
                  <th className="text-right">Prodáno ks</th>
                  <th className="text-right">Obrat</th>
                  <th className="text-right">Změna</th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map((r) => {
                  const delta = percentChange(r.revenue, r.prevRevenue);
                  return (
                    <tr key={r.categoryId ?? "none"}>
                      <td className="font-bold">{r.categoryName}</td>
                      <td>
                        <div className="h-3 bg-primary" style={{ width: `${(r.revenue / max) * 100}%` }} />
                        <div className="mt-1 h-2 bg-neutral-400" style={{ width: `${(r.prevRevenue / max) * 100}%` }} />
                      </td>
                      <td className="text-right">{r.unitsSold}</td>
                      <td className="text-right font-bold whitespace-nowrap">{formatMoney(r.revenue)}</td>
                      <td className={`text-right text-sm font-bold whitespace-nowrap ${delta !== null && delta >= 0 ? "text-good-ink" : "text-neutral-700"}`}>
                        {delta === null ? (
                          "nová"
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <TrendMark up={delta >= 0} />
                            {formatPercentChange(delta)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <p className="mt-4 text-sm text-neutral-700">
              Produkt ve více kategoriích se započítá do každé z nich, proto součet řádků může být vyšší než celkový obrat.
            </p>
          </>
        )}
      </Card>

      <DataFooter generatedAt={generatedAt}>Obrat = expedované objednávky v prodejních cenách.</DataFooter>
    </>
  );
}
