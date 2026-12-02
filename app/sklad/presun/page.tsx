import { Card, PageHeader } from "@/app/_components/ui";
import { numberParam } from "@/app/_lib/format";
import { stockFormOptions } from "../options";
import { TransferForm } from "../StockForms";

export default async function TransferPage({ searchParams }: PageProps<"/sklad/presun">) {
  const productId = numberParam((await searchParams).produkt);
  const options = await stockFormOptions();
  return (
    <>
      <PageHeader title="Přesun mezi sklady">
        Např. sezónní zboží z garáže do Hradce. Přesunout jde jen volné (nerezervované) zboží.
      </PageHeader>
      <Card width="form">
        <TransferForm {...options} productId={productId} />
      </Card>
    </>
  );
}
