"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formText, toActionState, type ActionState } from "@/app/_lib/actionResult";
import * as customers from "@/lib/services/customerService";

function customerInput(formData: FormData) {
  return {
    firstName: formText(formData, "firstName"),
    lastName: formText(formData, "lastName"),
    email: formText(formData, "email"),
    phone: formText(formData, "phone"),
    street: formText(formData, "street"),
    city: formText(formData, "city"),
    zip: formText(formData, "zip"),
  };
}

export async function createCustomerAction(_: ActionState, formData: FormData): Promise<ActionState> {
  let id: number;
  try {
    id = (await customers.createCustomer(customerInput(formData))).id;
  } catch (e) {
    return toActionState(e);
  }
  revalidatePath("/zakaznici");
  redirect(`/zakaznici/${id}`);
}

export async function updateCustomerAction(id: number, _: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await customers.updateCustomer(id, customerInput(formData));
  } catch (e) {
    return toActionState(e);
  }
  revalidatePath("/zakaznici");
  redirect(`/zakaznici/${id}`);
}
