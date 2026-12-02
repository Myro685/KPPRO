import { PageHeader } from "@/app/_components/ui";
import { listCategories } from "@/lib/services/catalogService";
import { createProductAction } from "../actions";
import { ProductForm } from "../ProductForm";

export default async function NewProductPage() {
  const categories = await listCategories();
  return (
    <>
      <PageHeader title="Nový produkt">Zásoby se k produktu přidávají příjmem na sklad.</PageHeader>
      <ProductForm action={createProductAction} categories={categories} submitLabel="Založit produkt" />
    </>
  );
}
