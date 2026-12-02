import Link from "next/link";
import { inputClass } from "@/app/_components/fields";
import { ButtonLink, Card, Empty, PageHeader, Table } from "@/app/_components/ui";
import { stringParam } from "@/app/_lib/format";
import { listCustomers } from "@/lib/services/customerService";

export default async function CustomersPage({ searchParams }: PageProps<"/zakaznici">) {
  const search = stringParam((await searchParams).q);
  const customers = await listCustomers(search);

  return (
    <>
      <PageHeader title="Zákazníci" actions={<ButtonLink href="/zakaznici/novy">Nový zákazník</ButtonLink>}>
        Zákazníci se nemažou – vracejí se ke svým objednávkám s reklamacemi.
      </PageHeader>
      <Card>
        <form className="mb-4 flex flex-wrap gap-2">
          <input name="q" defaultValue={search} placeholder="Jméno, e-mail nebo telefon" className={`${inputClass} mt-0 max-w-sm`} />
          <button className="rounded-xs border border-neutral-300 bg-white px-4 py-2 text-sm hover:bg-neutral-50">Hledat</button>
        </form>
        {customers.length === 0 ? (
          <Empty>Nikdo nenalezen.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Jméno</th>
                <th>E-mail</th>
                <th>Telefon</th>
                <th>Město</th>
                <th className="text-right">Objednávek</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/zakaznici/${c.id}`} className="font-bold hover:underline">
                      {c.lastName} {c.firstName}
                    </Link>
                  </td>
                  <td>{c.email}</td>
                  <td>{c.phone ?? "–"}</td>
                  <td>{c.city ?? "–"}</td>
                  <td className="text-right">{c.orderCount}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
