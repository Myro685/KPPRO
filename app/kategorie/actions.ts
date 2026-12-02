"use server";

import { revalidatePath } from "next/cache";
import { formText, toActionState, type ActionState } from "@/app/_lib/actionResult";
import * as catalog from "@/lib/services/catalogService";

export async function createCategoryAction(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const c = await catalog.createCategory({ name: formText(formData, "name") });
    revalidatePath("/kategorie");
    return { success: `Kategorie „${c.name}“ založena.` };
  } catch (e) {
    return toActionState(e);
  }
}

export async function renameCategoryAction(id: number, _: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await catalog.renameCategory(id, { name: formText(formData, "name") });
    revalidatePath("/kategorie");
    return { success: "Uloženo." };
  } catch (e) {
    return toActionState(e);
  }
}

export async function deleteCategoryAction(id: number): Promise<ActionState> {
  try {
    await catalog.deleteCategory(id);
    revalidatePath("/kategorie");
    return {};
  } catch (e) {
    return toActionState(e);
  }
}
