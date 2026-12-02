"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formText, toActionState, type ActionState } from "@/app/_lib/actionResult";
import * as catalog from "@/lib/services/catalogService";

function productInput(formData: FormData) {
  return {
    code: formText(formData, "code"),
    name: formText(formData, "name"),
    description: formText(formData, "description"),
    purchasePrice: formText(formData, "purchasePrice").replace(",", "."),
    salePrice: formText(formData, "salePrice").replace(",", "."),
    minStock: formText(formData, "minStock"),
    active: formData.get("active") === "on",
    categoryIds: formData.getAll("categoryIds").map(String),
  };
}

export async function createProductAction(_: ActionState, formData: FormData): Promise<ActionState> {
  let id: number;
  try {
    id = (await catalog.createProduct(productInput(formData))).id;
  } catch (e) {
    return toActionState(e);
  }
  revalidatePath("/produkty");
  redirect(`/produkty/${id}`);
}

export async function updateProductAction(id: number, _: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await catalog.updateProduct(id, productInput(formData));
  } catch (e) {
    return toActionState(e);
  }
  revalidatePath("/produkty");
  redirect(`/produkty/${id}`);
}
