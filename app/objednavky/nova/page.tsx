import { ActionForm, SubmitButton } from "@/app/_components/ActionForm";
import { Field, inputClass, Select } from "@/app/_components/fields";
import { Card, PageHeader } from "@/app/_components/ui";
import { numberParam } from "@/app/_lib/format";
import { listProducts } from "@/lib/services/catalogService";
import { listCustomerOptions } from "@/lib/services/customerService";
import { createOrderAction } from "../actions";
import { OrderLinesEditor } from "../OrderLinesEditor";

export default async function NewOrderPage({ searchParams }: PageProps<"/objednavky/nova">) {
  const customerId = numberParam((await searchParams).zakaznik);
  const [customers, products] = await Promise.all([listCustomerOptions(), listProducts()]);

  return (
    <>
      <PageHeader title="Nová objednávka">
        Při uložení se zboží rezervuje. Když na kteroukoli položku nejsou volné zásoby, objednávka se celá odmítne.
      </PageHeader>
      <Card width="wideForm">
        <ActionForm action={createOrderAction} className="space-y-4">
          <Select
            label="Zákazník"
            name="customerId"
            required
            defaultValue={customerId}
            options={customers.map((c) => ({ value: c.id, label: `${c.lastName} ${c.firstName} (${c.email})` }))}
          />
          <Field label="Položky" name="lines">
            <div className="mt-1">
              <OrderLinesEditor
                products={products
                  .filter((p) => p.active)
                  .map((p) => ({ id: p.id, code: p.code, name: p.name, salePrice: p.salePrice, free: p.free }))}
              />
            </div>
          </Field>
          <Field label="Poznámka" name="note">
            <textarea id="note" name="note" rows={2} className={inputClass} />
          </Field>
          <SubmitButton>Uložit objednávku</SubmitButton>
        </ActionForm>
      </Card>
    </>
  );
}
