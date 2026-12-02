import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, Card, Empty, PageHeader, StatusBadge, Table } from "@/app/_components/ui";
import { formatDate, formatDateTime, formatMoney, numberParam } from "@/app/_lib/format";
import { NotFoundError } from "@/lib/domain/errors";
import { getCustomerDetail } from "@/lib/services/customerService";

export default async function CustomerDetailPage({ params }: PageProps<"/zakaznici/[id]">) {
  const id = numberParam((await params).id);
  if (!id) notFound();
  const { customer, orders } = await getCustomerDetail(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });

  return (
    <>
      <PageHeader
        title={`${customer.firstName} ${customer.lastName}`}
        actions={
          <>
            <ButtonLink href={`/objednavky/nova?zakaznik=${id}`}>Nová objednávka</ButtonLink>
            <ButtonLink href={`/zakaznici/${id}/upravit`} variant="secondary">Upravit</ButtonLink>
          </>
        }
      >
        Zákazníkem od {formatDate(customer.createdAt)}
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Kontakt">
          <dl className="space-y-1 text-sm">
            <div><dt className="inline text-neutral-700">E-mail: </dt><dd className="inline">{customer.email}</dd></div>
            <div><dt className="inline text-neutral-700">Telefon: </dt><dd className="inline">{customer.phone ?? "–"}</dd></div>
            <div>
              <dt className="inline text-neutral-700">Adresa: </dt>
              <dd className="inline">{[customer.street, [customer.zip, customer.city].filter(Boolean).join(" ")].filter(Boolean).join(", ") || "–"}</dd>
            </div>
          </dl>
        </Card>
        <div className="min-w-0 lg:col-span-2">
          <Card title="Objednávky">
            {orders.length === 0 ? (
              <Empty>Zákazník zatím nic neobjednal.</Empty>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <th>Č.</th>
                    <th>Vytvořena</th>
                    <th>Stav</th>
                    <th className="text-right">Celkem</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><Link href={`/objednavky/${o.id}`} className="font-bold hover:underline">#{o.id}</Link></td>
                      <td>{formatDateTime(o.createdAt)}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td className="text-right">{formatMoney(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
