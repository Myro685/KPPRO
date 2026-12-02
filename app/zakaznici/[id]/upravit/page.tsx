import { notFound } from "next/navigation";
import { PageHeader } from "@/app/_components/ui";
import { numberParam } from "@/app/_lib/format";
import { NotFoundError } from "@/lib/domain/errors";
import { getCustomerDetail } from "@/lib/services/customerService";
import { updateCustomerAction } from "../../actions";
import { CustomerForm } from "../../CustomerForm";

export default async function EditCustomerPage({ params }: PageProps<"/zakaznici/[id]/upravit">) {
  const id = numberParam((await params).id);
  if (!id) notFound();
  const { customer } = await getCustomerDetail(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  return (
    <>
      <PageHeader title={`Upravit: ${customer.firstName} ${customer.lastName}`} />
      <CustomerForm action={updateCustomerAction.bind(null, id)} customer={customer} submitLabel="Uložit změny" />
    </>
  );
}
