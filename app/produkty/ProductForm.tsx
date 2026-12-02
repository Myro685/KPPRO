import { ActionForm, SubmitButton } from "@/app/_components/ActionForm";
import { Field, inputClass, TextInput } from "@/app/_components/fields";
import type { ActionState } from "@/app/_lib/actionResult";

interface ProductValues {
  code: string;
  name: string;
  description: string | null;
  purchasePrice: number;
  salePrice: number;
  minStock: number;
  active: boolean;
  categoryIds: number[];
}

export function ProductForm({
  action,
  categories,
  product,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  categories: { id: number; name: string }[];
  product?: ProductValues;
  submitLabel: string;
}) {
  return (
    <ActionForm action={action} className="max-w-2xl space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <TextInput label="Kód" name="code" defaultValue={product?.code} required hint="Např. KAC-CER. Barevná varianta má vlastní kód." />
        <div className="sm:col-span-2">
          <TextInput label="Název" name="name" defaultValue={product?.name} required />
        </div>
      </div>
      <Field label="Popis" name="description">
        <textarea id="description" name="description" rows={3} defaultValue={product?.description ?? ""} className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextInput label="Nákupní cena (Kč)" name="purchasePrice" type="number" step="0.01" min={0} defaultValue={product?.purchasePrice} required />
        <TextInput label="Prodejní cena (Kč)" name="salePrice" type="number" step="0.01" min={0} defaultValue={product?.salePrice} required />
        <TextInput label="Minimální zásoba (ks)" name="minStock" type="number" min={0} defaultValue={product?.minStock ?? 0} required />
      </div>
      <Field label="Kategorie" name="categoryIds" hint="Produkt může patřit do více kategorií zároveň.">
        <div className="mt-1 grid gap-1 sm:grid-cols-2">
          {categories.map((c) => (
            <label key={c.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="categoryIds" value={c.id} defaultChecked={product?.categoryIds.includes(c.id)} />
              {c.name}
            </label>
          ))}
        </div>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={product?.active ?? true} />
        Produkt se prodává (neaktivní produkt nejde objednat)
      </label>
      <SubmitButton>{submitLabel}</SubmitButton>
    </ActionForm>
  );
}
