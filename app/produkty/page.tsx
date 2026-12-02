import Link from "next/link";
import { inputClass } from "@/app/_components/fields";
import { ButtonLink, Card, Empty, HealthBadge, PageHeader, Table } from "@/app/_components/ui";
import { formatMoney, numberParam, stringParam } from "@/app/_lib/format";
import { listCategories, listProducts } from "@/lib/services/catalogService";

export default async function ProductsPage({ searchParams }: PageProps<"/produkty">) {
  const params = await searchParams;
  const search = stringParam(params.q);
  const categoryId = numberParam(params.kategorie);
  const [products, categories] = await Promise.all([listProducts({ search, categoryId }), listCategories()]);

  return (
    <>
      <PageHeader title="Produkty" actions={<ButtonLink href="/produkty/novy">Nový produkt</ButtonLink>} />
      <Card>
        <form className="mb-4 flex flex-wrap gap-2">
          <input name="q" defaultValue={search} placeholder="Hledat podle názvu nebo kódu" className={`${inputClass} mt-0 max-w-xs`} />
          <select name="kategorie" defaultValue={categoryId ?? ""} className={`${inputClass} mt-0 max-w-xs`}>
            <option value="">Všechny kategorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button className="rounded-xs border border-neutral-300 bg-white px-4 py-2 text-sm hover:bg-neutral-50">Filtrovat</button>
        </form>
        {products.length === 0 ? (
          <Empty>Žádný produkt neodpovídá filtru.</Empty>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Kód</th>
                <th>Název</th>
                <th className="text-right">Cena</th>
                <th className="text-right">Na skladě</th>
                <th className="text-right">Rezervováno</th>
                <th className="text-right">Volné</th>
                <th>Stav</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={p.active ? "" : "text-neutral-500"}>
                  <td className="text-sm font-bold whitespace-nowrap">{p.code}</td>
                  <td>
                    <Link href={`/produkty/${p.id}`} className="font-bold hover:underline">{p.name}</Link>
                    {!p.active && <span className="ml-2 text-xs">(neprodává se)</span>}
                  </td>
                  <td className="text-right">{formatMoney(p.salePrice)}</td>
                  <td className="text-right">{p.quantity}</td>
                  <td className="text-right">{p.reserved}</td>
                  <td className="text-right font-bold">{p.free}</td>
                  <td>{p.active && <HealthBadge health={p.health} />}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
