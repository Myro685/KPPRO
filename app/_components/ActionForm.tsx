"use client";

import { createContext, startTransition, useActionState, useContext, type ReactNode } from "react";
import type { ActionState } from "@/app/_lib/actionResult";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

const FormStateContext = createContext<{ state: ActionState; pending: boolean }>({
  state: {},
  pending: false,
});

/**
 * Formulář napojený na server action. Zobrazí chybu nebo potvrzení ze serveru
 * a přes kontext předá chyby jednotlivým polím.
 */
export function ActionForm({
  action,
  children,
  className,
  confirmMessage,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  /** Když je vyplněné, před odesláním se uživatele zeptá (např. u zrušení objednávky). */
  confirmMessage?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <FormStateContext.Provider value={{ state, pending }}>
      <form
        action={formAction}
        // React by po odeslání formulář vyprázdnil i při chybě; takhle zůstanou vyplněné
        // hodnoty zachované a uživatel jen opraví chybné pole.
        onSubmit={(e) => {
          e.preventDefault();
          if (confirmMessage && !window.confirm(confirmMessage)) return;
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data));
        }}
        className={className ?? "space-y-4"}
      >
        {state.error && (
          <p role="alert" className="rounded-md border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad-ink">
            {state.error}
          </p>
        )}
        {state.success && (
          <p role="status" className="rounded-md border border-good/40 bg-good/10 px-3 py-2 text-sm text-good-ink">
            {state.success}
          </p>
        )}
        {children}
      </form>
    </FormStateContext.Provider>
  );
}

export function FieldError({ name }: { name: string }) {
  const { state } = useContext(FormStateContext);
  const errors = state.fieldErrors?.[name];
  if (!errors?.length) return null;
  return <p className="mt-1 text-sm text-bad-ink">{errors.join(" ")}</p>;
}

export function SubmitButton({ children, variant = "primary" }: { children: ReactNode; variant?: "primary" | "danger" | "secondary" }) {
  const { pending } = useContext(FormStateContext);
  const styles = {
    primary: "bg-primary text-white hover:bg-primary-ink",
    danger: "bg-bad text-white hover:bg-bad-ink",
    secondary: "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50",
  }[variant];
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60 ${styles}`}
    >
      {pending ? "Ukládám…" : children}
    </button>
  );
}
