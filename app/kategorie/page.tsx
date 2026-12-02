import Link from "next/link";
import { ActionForm, FieldError, SubmitButton } from "@/app/_components/ActionForm";
import { inputClass } from "@/app/_components/fields";
import { Card, Empty, PageHeader } from "@/app/_components/ui";
import { listCategories } from "@/lib/services/catalogService";
import { createCategoryAction, deleteCategoryAction, renameCategoryAction } from "./actions";

export default async function CategoriesPage() {
  const categories = await listCategories();

  return (
    <>
      <PageHeader title="Kategorie">Produkt může patřit do více kategorií zároveň.</PageHeader>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Card>
            {categories.length === 0 ? (
              <Empty>Zatím žádné kategorie.</Empty>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {categories.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-start gap-3 py-3">
                    <ActionForm action={renameCategoryAction.bind(null, c.id)} className="flex flex-1 flex-wrap items-start gap-2">
                      <div className="min-w-48 flex-1">
                        <input name="name" defaultValue={c.name} aria-label="Název kategorie" className={`${inputClass} mt-0`} />
                        <FieldError name="name" />
                      </div>
                      <SubmitButton variant="secondary">Přejmenovat</SubmitButton>
                    </ActionForm>
                    <Link href={`/produkty?kategorie=${c.id}`} className="py-2 text-sm font-bold text-ink underline decoration-1 hover:decoration-2">
                      {c.productCount} produktů
                    </Link>
                    {c.productCount === 0 && (
                      <ActionForm action={deleteCategoryAction.bind(null, c.id)} className="">
                        <SubmitButton variant="danger">Smazat</SubmitButton>
                      </ActionForm>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <Card title="Nová kategorie">
          <ActionForm action={createCategoryAction}>
            <div>
              <input name="name" placeholder="Název" aria-label="Název nové kategorie" className={`${inputClass} mt-0`} required />
              <FieldError name="name" />
            </div>
            <SubmitButton>Přidat</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
