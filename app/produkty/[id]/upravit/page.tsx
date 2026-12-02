import { notFound } from "next/navigation";
import { PageHeader } from "@/app/_components/ui";
import { numberParam } from "@/app/_lib/format";
import { NotFoundError } from "@/lib/domain/errors";
import { getProductDetail, listCategories } from "@/lib/services/catalogService";
import { updateProductAction } from "../../actions";
import { ProductForm } from "../../ProductForm";

export default async function EditProductPage({ params }: PageProps<"/produkty/[id]/upravit">) {
  const id = numberParam((await params).id);
  if (!id) notFound();
  const detail = await getProductDetail(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  const categories = await listCategories();
  const { product } = detail;

  return (
    <>
      <PageHeader title={`Upravit: ${product.name}`}>
        Změna prodejní ceny se nepromítne do už přijatých objednávek – ty mají cenu uloženou u položky.
      </PageHeader>
      <ProductForm
        action={updateProductAction.bind(null, id)}
        categories={categories}
        product={{ ...product, categoryIds: detail.categories.map((c) => c.id) }}
        submitLabel="Uložit změny"
      />
    </>
  );
}
