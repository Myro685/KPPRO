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
      className={`rounded-xs px-3.5 py-1.5 text-[0.95rem] ${status === s ? "bg-sign font-bold text-ink" : "bg-white text-ink ring-1 ring-black/15 hover:bg-neutral-100"}`}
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
                <th className="hidden sm:table-cell">Vytvořena</th>
                <th>Zákazník</th>
                <th className="hidden text-right sm:table-cell">Položek</th>
                <th className="hidden text-right sm:table-cell">Celkem</th>
                <th>Stav</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/objednavky/${o.id}`} className="font-bold hover:underline">#{o.id}</Link></td>
                  <td className="hidden whitespace-nowrap sm:table-cell">{formatDateTime(o.createdAt)}</td>
                  <td>
                    <Link href={`/zakaznici/${o.customerId}`} className="hover:underline">{o.customerName}</Link>
                    {/* Na mobilu se datum a částka vejdou pod jméno, aby byl stav vidět bez posouvání tabulky. */}
                    <div className="text-sm text-neutral-700 sm:hidden">
                      {formatDateTime(o.createdAt)} · {formatMoney(o.total)}
                    </div>
                  </td>
                  <td className="hidden text-right sm:table-cell">{o.itemCount}</td>
                  <td className="hidden text-right sm:table-cell">{formatMoney(o.total)}</td>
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
