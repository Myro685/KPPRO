import Link from "next/link";
import { ButtonLink, Card, Empty, HealthBadge, PageHeader, Table } from "@/app/_components/ui";
import { getStockOverview } from "@/lib/services/stockService";

const rowColor = { OUT: "bg-bad/5", LOW: "bg-warn/5", OK: "" } as const;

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
        Čísla ve tvaru <b>na skladě</b> / <span className="text-neutral-700">z toho rezervováno</span>. Volné = na skladě − rezervováno.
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
                  <th key={w.id} className="text-right">
                    {/* Na mobilu jen první slovo (Hradec, Garáž), aby se tabulka vešla na šířku. */}
                    <span className="sm:hidden">{w.name.split(" ")[0]}</span>
                    <span className="hidden sm:inline">{w.name}</span>
                  </th>
                ))}
                <th className="text-right">Volné<span className="hidden sm:inline"> celkem</span></th>
                <th className="hidden text-right sm:table-cell">Minimum</th>
                <th className="hidden sm:table-cell">Stav</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={rowColor[r.health]}>
                  <td>
                    <Link href={`/produkty/${r.id}`} className="font-bold hover:underline">{r.name}</Link>
                    <div className="text-sm text-neutral-700">{r.code}</div>
                    {/* Na mobilu je stav pod názvem; sloupce Minimum a Stav se zobrazí až na širší obrazovce. */}
                    {r.health !== "OK" && (
                      <div className="mt-1 sm:hidden"><HealthBadge health={r.health} /></div>
                    )}
                  </td>
                  {r.byWarehouse.map((c) => (
                    <td key={c.warehouseId} className="text-right whitespace-nowrap">
                      <b>{c.quantity}</b>
                      {c.reserved > 0 && <span className="text-neutral-700"> / {c.reserved}</span>}
                    </td>
                  ))}
                  <td className="text-right font-bold">{r.free}</td>
                  <td className="hidden text-right sm:table-cell">{r.minStock}</td>
                  <td className="hidden sm:table-cell"><HealthBadge health={r.health} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
