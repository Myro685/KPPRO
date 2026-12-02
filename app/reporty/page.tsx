import { DataFooter, Kpi } from "@/app/_components/dashboard";
import { inputClass } from "@/app/_components/fields";
import { Card, Empty, PageHeader, Table } from "@/app/_components/ui";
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

      <form className="mb-6 flex flex-wrap items-end gap-2">
        <label className="text-sm font-medium text-stone-700">
          Měsíc
          <input type="month" name="mesic" defaultValue={month} className={`${inputClass} max-w-48`} />
        </label>
        <button className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm hover:bg-stone-50">Zobrazit</button>
        <span className="pb-2 text-sm text-stone-500">
          {formatMonth(month)} ve srovnání s {formatMonth(prevMonth)}
          {isCurrent && " · měsíc ještě běží"}
        </span>
      </form>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:max-w-2xl">
        <Kpi
          hero
          label="Obrat"
          value={formatMoneyWhole(total.revenue)}
          href={`/reporty?mesic=${prevMonth}`}
          tone="primary"
          detail={`${formatMonth(prevMonth)}: ${formatMoneyWhole(prevTotal.revenue)}`}
          comparison={change === null ? "předchozí měsíc bez obratu" : `${formatPercentChange(change)} proti předchozímu měsíci`}
          comparisonTone={change !== null && change >= 0 ? "good" : "neutral"}
        />
        <Kpi
          label="Expedovaných objednávek"
          value={String(total.orderCount)}
          href={`/objednavky?stav=SHIPPED`}
          detail={`${formatMonth(prevMonth)}: ${prevTotal.orderCount}`}
          comparison={
            total.orderCount > 0
              ? `průměrná objednávka ${formatMoneyWhole(total.revenue / total.orderCount)}`
              : undefined
          }
        />
      </div>

      <Card title="Obrat podle kategorií">
        <p className="-mt-2 mb-3 flex flex-wrap items-center gap-4 text-sm text-stone-500">
          <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4 rounded-sm bg-primary" /> {formatMonth(month)}</span>
          <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4 rounded-sm bg-stone-300" /> {formatMonth(prevMonth)}</span>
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
                      <td className="font-medium">{r.categoryName}</td>
                      <td>
                        <div className="h-2.5 rounded-sm bg-primary" style={{ width: `${(r.revenue / max) * 100}%` }} />
                        <div className="mt-0.5 h-1.5 rounded-sm bg-stone-300" style={{ width: `${(r.prevRevenue / max) * 100}%` }} />
                      </td>
                      <td className="text-right">{r.unitsSold}</td>
                      <td className="text-right font-semibold">{formatMoney(r.revenue)}</td>
                      <td className={`whitespace-nowrap text-right text-xs ${delta !== null && delta >= 0 ? "text-good-ink" : "text-stone-600"}`}>
                        {delta === null ? "nové" : formatPercentChange(delta)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <p className="mt-3 text-xs text-stone-500">
              Produkt ve více kategoriích se započítá do každé z nich, proto součet řádků může být vyšší než celkový obrat.
            </p>
          </>
        )}
      </Card>

      <DataFooter generatedAt={generatedAt}>Obrat = expedované objednávky v prodejních cenách.</DataFooter>
    </>
  );
}
