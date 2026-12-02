import Link from "next/link";
import { ButtonLink, Card, Empty, HealthBadge, PageHeader, StatusBadge, Table } from "@/app/_components/ui";
import { formatDateTime, formatMoney } from "@/app/_lib/format";
import { getDashboard } from "@/lib/services/reportService";

export default async function DashboardPage() {
  const { reorder, recentOrders, counts } = await getDashboard();

  return (
    <>
      <PageHeader
        title="Přehled"
        actions={
          <>
            <ButtonLink href="/objednavky/nova">Nová objednávka</ButtonLink>
            <ButtonLink href="/sklad/prijem" variant="secondary">Příjem zboží</ButtonLink>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Nové objednávky" value={counts.NEW} href="/objednavky?stav=NEW" />
        <Stat label="Zaplacené k expedici" value={counts.PAID} href="/objednavky?stav=PAID" />
        <Stat label="Expedované" value={counts.SHIPPED} href="/objednavky?stav=SHIPPED" />
        <Stat label="Pod minimem" value={reorder.length} href="/sklad" alert={reorder.length > 0} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Co doobjednat">
          {reorder.length === 0 ? (
            <Empty>Všechny produkty jsou nad minimální zásobou.</Empty>
          ) : (
            <Table>
              <thead>
                <tr>
                  <th>Produkt</th>
                  <th className="text-right">Volné</th>
                  <th className="text-right">Minimum</th>
                  <th className="text-right">Chybí</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {reorder.map((p) => (
                  <tr key={p.id} className={p.health === "OUT" ? "bg-red-50" : "bg-amber-50/50"}>
                    <td>
                      <Link href={`/produkty/${p.id}`} className="font-medium hover:underline">
                        {p.name}
                      </Link>
                      <div className="text-xs text-stone-500">{p.code}</div>
                    </td>
                    <td className="text-right">{p.free}</td>
                    <td className="text-right">{p.minStock}</td>
                    <td className="text-right font-semibold">{p.missing}</td>
                    <td><HealthBadge health={p.health} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>

        <Card title="Poslední objednávky" actions={<Link href="/objednavky" className="text-sm text-amber-800 hover:underline">Všechny</Link>}>
          {recentOrders.length === 0 ? (
            <Empty>Zatím žádné objednávky.</Empty>
          ) : (
            <Table>
              <thead>
                <tr>
                  <th>Č.</th>
                  <th>Zákazník</th>
                  <th>Stav</th>
                  <th className="text-right">Celkem</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/objednavky/${o.id}`} className="font-medium hover:underline">#{o.id}</Link>
                      <div className="text-xs text-stone-500">{formatDateTime(o.createdAt)}</div>
                    </td>
                    <td>{o.customerName}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="text-right">{formatMoney(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}

function Stat({ label, value, href, alert }: { label: string; value: number; href: string; alert?: boolean }) {
  return (
    <Link
      href={href}
      className={`rounded-lg border p-4 shadow-sm transition hover:shadow ${alert ? "border-red-300 bg-red-50" : "border-stone-200 bg-white"}`}
    >
      <div className={`text-3xl font-bold ${alert ? "text-red-700" : "text-stone-900"}`}>{value}</div>
      <div className="text-sm text-stone-600">{label}</div>
    </Link>
  );
}
