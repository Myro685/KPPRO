import { ActionForm, SubmitButton } from "@/app/_components/ActionForm";
import { TextInput } from "@/app/_components/fields";
import type { ActionState } from "@/app/_lib/actionResult";

interface CustomerValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  street: string | null;
  city: string | null;
  zip: string | null;
}

export function CustomerForm({
  action,
  customer,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  customer?: CustomerValues;
  submitLabel: string;
}) {
  return (
    <ActionForm action={action} className="max-w-2xl space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Jméno" name="firstName" defaultValue={customer?.firstName} required />
        <TextInput label="Příjmení" name="lastName" defaultValue={customer?.lastName} required />
        <TextInput label="E-mail" name="email" type="email" defaultValue={customer?.email} required hint="Podle e-mailu se zákazník jednoznačně pozná." />
        <TextInput label="Telefon" name="phone" defaultValue={customer?.phone} />
      </div>
      <TextInput label="Ulice a číslo" name="street" defaultValue={customer?.street} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <TextInput label="Město" name="city" defaultValue={customer?.city} />
        </div>
        <TextInput label="PSČ" name="zip" defaultValue={customer?.zip} />
      </div>
      <SubmitButton>{submitLabel}</SubmitButton>
    </ActionForm>
  );
}
