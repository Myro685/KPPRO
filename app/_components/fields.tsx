import type { ReactNode } from "react";
import { FieldError } from "./ActionForm";

export const inputClass =
  "mt-1 block min-h-10 w-full rounded-xs border-[1.5px] border-neutral-400 bg-white px-3 py-2 text-[0.95rem] text-ink placeholder:text-neutral-600 hover:border-neutral-600 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink focus-visible:shadow-none";

export function Field({
  label,
  name,
  children,
  hint,
}: {
  label: string;
  name: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-bold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-sm text-neutral-700">{hint}</p>}
      <FieldError name={name} />
    </div>
  );
}

export function TextInput({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  hint,
  step,
  min,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  required?: boolean;
  hint?: string;
  step?: string;
  min?: number;
}) {
  return (
    <Field label={label} name={name} hint={hint}>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        step={step}
        min={min}
        className={inputClass}
      />
    </Field>
  );
}

export function Select({
  label,
  name,
  options,
  defaultValue,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  options: { value: number | string; label: string }[];
  defaultValue?: number | string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <Field label={label} name={name}>
      <select id={name} name={name} defaultValue={defaultValue ?? ""} required={required} className={inputClass}>
        <option value="">{placeholder ?? "— vyberte —"}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
