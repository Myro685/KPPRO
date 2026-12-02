"use server";

import { revalidatePath } from "next/cache";
import { formText, toActionState, type ActionState } from "@/app/_lib/actionResult";
import * as stock from "@/lib/services/stockService";

function done(message: string): ActionState {
  revalidatePath("/", "layout");
  return { success: message };
}

export async function receiveAction(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await stock.receiveStock({
      productId: formText(formData, "productId"),
      warehouseId: formText(formData, "warehouseId"),
      quantity: formText(formData, "quantity"),
      note: formText(formData, "note"),
    });
    return done(`Naskladněno ${formText(formData, "quantity")} ks.`);
  } catch (e) {
    return toActionState(e);
  }
}

export async function transferAction(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await stock.transferStock({
      productId: formText(formData, "productId"),
      fromWarehouseId: formText(formData, "fromWarehouseId"),
      toWarehouseId: formText(formData, "toWarehouseId"),
      quantity: formText(formData, "quantity"),
      note: formText(formData, "note"),
    });
    return done(`Přesunuto ${formText(formData, "quantity")} ks.`);
  } catch (e) {
    return toActionState(e);
  }
}

export async function inventoryAction(_: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const diff = await stock.recordInventory({
      productId: formText(formData, "productId"),
      warehouseId: formText(formData, "warehouseId"),
      counted: formText(formData, "counted"),
      note: formText(formData, "note"),
    });
    return done(
      diff === 0
        ? "Stav sedí s evidencí, nic se nezapisovalo."
        : `Inventura zapsána, rozdíl ${diff > 0 ? "+" : ""}${diff} ks.`,
    );
  } catch (e) {
    return toActionState(e);
  }
}
