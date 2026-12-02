import { Card, PageHeader } from "@/app/_components/ui";
import { numberParam } from "@/app/_lib/format";
import { stockFormOptions } from "../options";
import { InventoryForm } from "../StockForms";

export default async function InventoryPage({ searchParams }: PageProps<"/sklad/inventura">) {
  const productId = numberParam((await searchParams).produkt);
  const options = await stockFormOptions();
  return (
    <>
      <PageHeader title="Inventura">
        Zadejte, kolik kusů na skladě skutečně je. Rozdíl proti evidenci se zapíše jako pohyb „Inventura“,
        takže je vždy vidět, kolik čeho chybělo nebo přebývalo.
      </PageHeader>
      <Card width="form">
        <InventoryForm {...options} productId={productId} />
      </Card>
    </>
  );
}
