import { Card, PageHeader } from "@/app/_components/ui";
import { numberParam } from "@/app/_lib/format";
import { stockFormOptions } from "../options";
import { ReceiptForm } from "../StockForms";

export default async function ReceiptPage({ searchParams }: PageProps<"/sklad/prijem">) {
  const productId = numberParam((await searchParams).produkt);
  const options = await stockFormOptions();
  return (
    <>
      <PageHeader title="Příjem zboží">Naskladnění dodávky. Zapíše se jako pohyb „Příjem“.</PageHeader>
      <Card width="form">
        <ReceiptForm {...options} productId={productId} />
      </Card>
    </>
  );
}
