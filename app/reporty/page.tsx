import { inputClass } from "@/app/_components/fields";
import { Card, Empty, PageHeader, Table } from "@/app/_components/ui";
import { formatMoney, stringParam } from "@/app/_lib/format";
import { getMonthlyTurnover } from "@/lib/services/reportService";

function parseMonth(value: string | undefined): { year: number; month: number } {
  const match = value?.match(/^(\d{4})-(\d{2})$/);
  if (match) {
    const month = Number(match[2]);
    if (month >= 1 && month <= 12) return { year: Number(match[1]), month };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export default async function ReportsPage({ searchParams }: PageProps<"/reporty">) {
  const { year, month } = parseMonth(stringParam((await searchParams).mesic));
  const monthValue = `${year}-${String(month).padStart(2, "0")}`;
  const { byCategory, total } = await getMonthlyTurnover(year, month);
  const max = Math.max(1, ...byCategory.map((r) => r.revenue));

  return (
    <>
      <PageHeader title="Obrat po kategoriích">
        Počítají se objednávky expedované ve zvoleném měsíci, za ceny, za které se prodalo.
      </PageHeader>
      <form className="mb-4 flex flex-wrap items-center gap-2">
        <input type="month" name="mesic" defaultValue={monthValue} aria-label="Měsíc" className={`${inputClass} mt-0 max-w-48`} />
        <button className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm hover:bg-stone-50">Zobrazit</button>
      </form>

      <div className="mb-6 grid grid-cols-2 gap-3 md:max-w-md">
        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
          <div className="text-2xl font-bold">{formatMoney(total.revenue)}</div>
          <div className="text-sm text-stone-600">Celkový obrat</div>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
          <div className="text-2xl font-bold">{total.orderCount}</div>
          <div className="text-sm text-stone-600">Expedovaných objednávek</div>
        </div>
      </div>

      <Card>
        {byCategory.length === 0 ? (
          <Empty>V tomto měsíci nebylo nic expedováno.</Empty>
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <th>Kategorie</th>
                  <th className="w-1/3"></th>
                  <th className="text-right">Objednávek</th>
                  <th className="text-right">Prodáno ks</th>
                  <th className="text-right">Obrat</th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map((r) => (
                  <tr key={r.categoryId ?? "none"}>
                    <td className="font-medium">{r.categoryName}</td>
                    <td>
                      <div className="h-3 rounded bg-amber-600" style={{ width: `${(r.revenue / max) * 100}%` }} />
                    </td>
                    <td className="text-right">{r.orderCount}</td>
                    <td className="text-right">{r.unitsSold}</td>
                    <td className="text-right font-semibold">{formatMoney(r.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <p className="mt-3 text-xs text-stone-500">
              Produkt ve více kategoriích se započítá do každé z nich, proto součet řádků může být vyšší než celkový obrat.
            </p>
          </>
        )}
      </Card>
    </>
  );
}
