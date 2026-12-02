import Link from "next/link";
import { ButtonLink, Card, Empty, HealthBadge, PageHeader, Table } from "@/app/_components/ui";
import { getStockOverview } from "@/lib/services/stockService";

const rowColor = { OUT: "bg-red-50", LOW: "bg-amber-50", OK: "" } as const;

export default async function StockPage() {
  const { warehouses, rows } = await getStockOverview();

  return (
    <>
      <PageHeader
        title="Zásoby"
        actions={
          <>
            <ButtonLink href="/sklad/prijem">Příjem</ButtonLink>
            <ButtonLink href="/sklad/presun" variant="secondary">Přesun mezi sklady</ButtonLink>
            <ButtonLink href="/sklad/inventura" variant="secondary">Inventura</ButtonLink>
          </>
        }
      >
        Čísla ve tvaru <b>na skladě</b> / <span className="text-stone-500">z toho rezervováno</span>. Volné = na skladě − rezervováno.
      </PageHeader>
      <Card>
        {rows.length === 0 ? (
          <Empty>Žádné produkty.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Produkt</th>
                {warehouses.map((w) => (
                  <th key={w.id} className="text-right">{w.name}</th>
                ))}
                <th className="text-right">Volné celkem</th>
                <th className="text-right">Minimum</th>
                <th>Stav</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={rowColor[r.health]}>
                  <td>
                    <Link href={`/produkty/${r.id}`} className="font-medium hover:underline">{r.name}</Link>
                    <div className="font-mono text-xs text-stone-500">{r.code}</div>
                  </td>
                  {r.byWarehouse.map((c) => (
                    <td key={c.warehouseId} className="text-right whitespace-nowrap">
                      <b>{c.quantity}</b>
                      {c.reserved > 0 && <span className="text-stone-500"> / {c.reserved}</span>}
                    </td>
                  ))}
                  <td className="text-right font-semibold">{r.free}</td>
                  <td className="text-right">{r.minStock}</td>
                  <td><HealthBadge health={r.health} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
