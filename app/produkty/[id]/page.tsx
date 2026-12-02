import Link from "next/link";
import { notFound } from "next/navigation";
import { MovementTable } from "@/app/_components/MovementTable";
import { ButtonLink, Card, HealthBadge, PageHeader, Table } from "@/app/_components/ui";
import { formatMoney, numberParam } from "@/app/_lib/format";
import { NotFoundError } from "@/lib/domain/errors";
import { getProductDetail } from "@/lib/services/catalogService";

export default async function ProductDetailPage({ params }: PageProps<"/produkty/[id]">) {
  const id = numberParam((await params).id);
  if (!id) notFound();
  const detail = await getProductDetail(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const { product, categories, stock, movements, free, health } = detail;

  return (
    <>
      <PageHeader
        title={product.name}
        actions={
          <>
            <ButtonLink href={`/produkty/${id}/upravit`} variant="secondary">Upravit</ButtonLink>
            <ButtonLink href={`/sklad/prijem?produkt=${id}`} variant="secondary">Příjem</ButtonLink>
            <ButtonLink href={`/sklad/presun?produkt=${id}`} variant="secondary">Přesun</ButtonLink>
            <ButtonLink href={`/sklad/inventura?produkt=${id}`} variant="secondary">Inventura</ButtonLink>
          </>
        }
      >
        <span className="font-mono">{product.code}</span>
        {!product.active && <span className="ml-2 font-semibold text-bad-ink">Neprodává se</span>}
      </PageHeader>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card title="Údaje">
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-stone-500">Nákupní cena</dt>
            <dd>{formatMoney(product.purchasePrice)}</dd>
            <dt className="text-stone-500">Prodejní cena</dt>
            <dd>{formatMoney(product.salePrice)}</dd>
            <dt className="text-stone-500">Minimální zásoba</dt>
            <dd>{product.minStock} ks</dd>
            <dt className="text-stone-500">Kategorie</dt>
            <dd>
              {categories.length === 0
                ? "–"
                : categories.map((c, i) => (
                    <span key={c.id}>
                      {i > 0 && ", "}
                      <Link href={`/produkty?kategorie=${c.id}`} className="hover:underline">{c.name}</Link>
                    </span>
                  ))}
            </dd>
          </dl>
          {product.description && <p className="mt-3 text-sm text-stone-700">{product.description}</p>}
        </Card>

        <Card title="Zásoby po skladech" actions={<HealthBadge health={health} />}>
          <Table>
            <thead>
              <tr>
                <th>Sklad</th>
                <th className="text-right">Na skladě</th>
                <th className="text-right">Rezervováno</th>
                <th className="text-right">Volné</th>
              </tr>
            </thead>
            <tbody>
              {stock.map((s) => (
                <tr key={s.warehouseId}>
                  <td>{s.warehouseName}</td>
                  <td className="text-right">{s.quantity}</td>
                  <td className="text-right">{s.reserved}</td>
                  <td className="text-right font-semibold">{s.quantity - s.reserved}</td>
                </tr>
              ))}
              <tr className="font-semibold">
                <td>Celkem</td>
                <td className="text-right">{stock.reduce((a, s) => a + s.quantity, 0)}</td>
                <td className="text-right">{stock.reduce((a, s) => a + s.reserved, 0)}</td>
                <td className="text-right">{free}</td>
              </tr>
            </tbody>
          </Table>
        </Card>
      </div>

      <Card
        title="Historie pohybů"
        actions={<Link href={`/pohyby?produkt=${id}`} className="text-sm text-primary-ink hover:underline">Filtrovat v pohybech</Link>}
      >
        <MovementTable movements={movements} hideProduct />
      </Card>
    </>
  );
}
