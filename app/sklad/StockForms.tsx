import { ActionForm, SubmitButton } from "@/app/_components/ActionForm";
import { Field, inputClass, Select, TextInput } from "@/app/_components/fields";
import { inventoryAction, receiveAction, transferAction } from "./actions";

type Option = { value: number; label: string };

function Note() {
  return (
    <Field label="Poznámka / důvod" name="note">
      <input id="note" name="note" className={inputClass} placeholder="např. dodávka od truhláře, číslo dodacího listu" />
    </Field>
  );
}

export function ReceiptForm({ products, warehouses, productId }: { products: Option[]; warehouses: Option[]; productId?: number }) {
  return (
    <ActionForm action={receiveAction} className="max-w-xl space-y-4">
      <Select label="Produkt" name="productId" options={products} defaultValue={productId} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Sklad" name="warehouseId" options={warehouses} defaultValue={warehouses[0]?.value} required />
        <TextInput label="Množství (ks)" name="quantity" type="number" min={1} required />
      </div>
      <Note />
      <SubmitButton>Naskladnit</SubmitButton>
    </ActionForm>
  );
}

export function TransferForm({ products, warehouses, productId }: { products: Option[]; warehouses: Option[]; productId?: number }) {
  return (
    <ActionForm action={transferAction} className="max-w-xl space-y-4">
      <Select label="Produkt" name="productId" options={products} defaultValue={productId} required />
      <div className="grid gap-4 sm:grid-cols-3">
        <Select label="Ze skladu" name="fromWarehouseId" options={warehouses} defaultValue={warehouses[1]?.value} required />
        <Select label="Do skladu" name="toWarehouseId" options={warehouses} defaultValue={warehouses[0]?.value} required />
        <TextInput label="Množství (ks)" name="quantity" type="number" min={1} required />
      </div>
      <Note />
      <SubmitButton>Přesunout</SubmitButton>
    </ActionForm>
  );
}

export function InventoryForm({ products, warehouses, productId }: { products: Option[]; warehouses: Option[]; productId?: number }) {
  return (
    <ActionForm action={inventoryAction} className="max-w-xl space-y-4">
      <Select label="Produkt" name="productId" options={products} defaultValue={productId} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Sklad" name="warehouseId" options={warehouses} required />
        <TextInput label="Skutečně napočítáno (ks)" name="counted" type="number" min={0} required />
      </div>
      <Note />
      <SubmitButton>Zapsat inventuru</SubmitButton>
    </ActionForm>
  );
}
