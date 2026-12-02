import { PageHeader } from "@/app/_components/ui";
import { createCustomerAction } from "../actions";
import { CustomerForm } from "../CustomerForm";

export default function NewCustomerPage() {
  return (
    <>
      <PageHeader title="Nový zákazník" />
      <CustomerForm action={createCustomerAction} submitLabel="Založit zákazníka" />
    </>
  );
}
