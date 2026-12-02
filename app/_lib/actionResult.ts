import { BusinessRuleError, NotFoundError } from "@/lib/domain/errors";
import { ValidationError } from "@/lib/services/validation";

/** Výsledek server action, který formulář zobrazí uživateli. */
export interface ActionState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  success?: string;
}

/**
 * Převede chybu ze služby na stav formuláře. Obchodní chyby se ukážou uživateli,
 * neočekávané chyby se zalogují a uživatel uvidí obecnou zprávu.
 */
export function toActionState(error: unknown): ActionState {
  if (error instanceof ValidationError) {
    return { error: error.message, fieldErrors: error.fieldErrors };
  }
  if (error instanceof BusinessRuleError || error instanceof NotFoundError) {
    return { error: error.message };
  }
  console.error(error);
  return { error: "Nastala neočekávaná chyba. Zkuste to prosím znovu." };
}

export function formText(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}
