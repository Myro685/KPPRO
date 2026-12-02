import Link from "next/link";
import { ButtonLink, Card, Empty, PageHeader, StatusBadge, Table } from "@/app/_components/ui";
import { formatDateTime, formatMoney, stringParam } from "@/app/_lib/format";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type OrderStatus } from "@/lib/domain/order";
import { listOrders } from "@/lib/services/orderService";

export default async function OrdersPage({ searchParams }: PageProps<"/objednavky">) {
  const statusParam = stringParam((await searchParams).stav);
  const status = ORDER_STATUSES.includes(statusParam as OrderStatus) ? (statusParam as OrderStatus) : undefined;
  const orders = await listOrders({ status });

  const tab = (s: OrderStatus | undefined, label: string) => (
    <Link
      key={label}
      href={s ? `/objednavky?stav=${s}` : "/objednavky"}
      className={`rounded-full px-3 py-1 text-sm ${status === s ? "bg-amber-800 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-stone-50"}`}
    >
      {label}
    </Link>
  );

  return (
    <>
      <PageHeader title="Objednávky" actions={<ButtonLink href="/objednavky/nova">Nová objednávka</ButtonLink>} />
      <div className="mb-4 flex flex-wrap gap-2">
        {tab(undefined, "Všechny")}
        {ORDER_STATUSES.map((s) => tab(s, ORDER_STATUS_LABELS[s]))}
      </div>
      <Card>
        {orders.length === 0 ? (
          <Empty>Žádné objednávky.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Č.</th>
                <th>Vytvořena</th>
                <th>Zákazník</th>
                <th className="text-right">Položek</th>
                <th className="text-right">Celkem</th>
                <th>Stav</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/objednavky/${o.id}`} className="font-medium hover:underline">#{o.id}</Link></td>
                  <td className="whitespace-nowrap">{formatDateTime(o.createdAt)}</td>
                  <td><Link href={`/zakaznici/${o.customerId}`} className="hover:underline">{o.customerName}</Link></td>
                  <td className="text-right">{o.itemCount}</td>
                  <td className="text-right">{formatMoney(o.total)}</td>
                  <td><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
