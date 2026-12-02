"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formText, toActionState, type ActionState } from "@/app/_lib/actionResult";
import * as orders from "@/lib/services/orderService";

export async function createOrderAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const productIds = formData.getAll("productId").map(String);
  const quantities = formData.getAll("quantity").map(String);
  const lines = productIds
    .map((productId, i) => ({ productId, quantity: quantities[i] ?? "" }))
    .filter((l) => l.productId !== "");

  let id: number;
  try {
    id = await orders.createOrder({
      customerId: formText(formData, "customerId"),
      note: formText(formData, "note"),
      lines,
    });
  } catch (e) {
    return toActionState(e);
  }
  revalidatePath("/", "layout");
  redirect(`/objednavky/${id}`);
}

async function run(orderId: number, fn: () => Promise<void>, message: string): Promise<ActionState> {
  try {
    await fn();
  } catch (e) {
    return toActionState(e);
  }
  revalidatePath("/", "layout");
  revalidatePath(`/objednavky/${orderId}`);
  return { success: message };
}

export async function payOrderAction(orderId: number): Promise<ActionState> {
  return run(orderId, () => orders.markPaid(orderId), "Objednávka označena jako zaplacená.");
}

export async function shipOrderAction(orderId: number): Promise<ActionState> {
  return run(orderId, () => orders.shipOrder(orderId), "Objednávka expedována, zboží odepsáno ze skladů.");
}

export async function cancelOrderAction(orderId: number): Promise<ActionState> {
  return run(orderId, () => orders.cancelOrder(orderId), "Objednávka zrušena, rezervace uvolněny.");
}

export async function changeItemAction(
  orderId: number,
  itemId: number,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const quantity = Number(formText(formData, "quantity"));
  return run(orderId, () => orders.changeItemQuantity(orderId, itemId, quantity), "Množství upraveno.");
}

export async function addItemAction(orderId: number, _: ActionState, formData: FormData): Promise<ActionState> {
  const productId = Number(formText(formData, "productId"));
  const quantity = Number(formText(formData, "quantity"));
  if (!productId) return { error: "Vyberte produkt." };
  return run(orderId, () => orders.addItem(orderId, productId, quantity), "Položka přidána.");
}
