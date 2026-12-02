import { z } from "zod";
import { BusinessRuleError } from "@/lib/domain/errors";

/** Neplatný vstup z formuláře – nese chyby k jednotlivým polím. */
export class ValidationError extends BusinessRuleError {
  constructor(public readonly fieldErrors: Record<string, string[] | undefined>) {
    super("Formulář obsahuje chyby.");
    this.name = "ValidationError";
  }
}

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ValidationError(z.flattenError(result.error).fieldErrors as Record<string, string[]>);
  }
  return result.data;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Nejvýš ${max} znaků.`)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

const money = z.coerce
  .number({ error: "Zadejte číslo." })
  .min(0, "Cena nesmí být záporná.")
  .max(99_999_999, "Příliš vysoká cena.")
  .transform((v) => Math.round(v * 100) / 100);

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Zadejte název kategorie.").max(100, "Nejvýš 100 znaků."),
});

export const productSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Zadejte kód produktu.")
    .max(40, "Nejvýš 40 znaků.")
    .transform((v) => v.toUpperCase()),
  name: z.string().trim().min(1, "Zadejte název produktu.").max(200, "Nejvýš 200 znaků."),
  description: optionalText(5000),
  purchasePrice: money,
  salePrice: money,
  minStock: z.coerce.number().int("Zadejte celé číslo.").min(0, "Minimum nesmí být záporné."),
  active: z.boolean().default(true),
  categoryIds: z.array(z.coerce.number().int().positive()).default([]),
});

export const customerSchema = z.object({
  firstName: z.string().trim().min(1, "Zadejte jméno.").max(100),
  lastName: z.string().trim().min(1, "Zadejte příjmení.").max(100),
  email: z.string().trim().toLowerCase().pipe(z.email("Neplatný e-mail.")),
  phone: optionalText(30),
  street: optionalText(200),
  city: optionalText(100),
  zip: optionalText(10),
});

const quantity = z.coerce
  .number({ error: "Zadejte číslo." })
  .int("Zadejte celé číslo.")
  .positive("Množství musí být kladné.");

export const receiptSchema = z.object({
  productId: z.coerce.number().int().positive("Vyberte produkt."),
  warehouseId: z.coerce.number().int().positive("Vyberte sklad."),
  quantity,
  note: optionalText(500),
});

export const transferSchema = z.object({
  productId: z.coerce.number().int().positive("Vyberte produkt."),
  fromWarehouseId: z.coerce.number().int().positive("Vyberte zdrojový sklad."),
  toWarehouseId: z.coerce.number().int().positive("Vyberte cílový sklad."),
  quantity,
  note: optionalText(500),
});

export const inventorySchema = z.object({
  productId: z.coerce.number().int().positive("Vyberte produkt."),
  warehouseId: z.coerce.number().int().positive("Vyberte sklad."),
  counted: z.coerce.number({ error: "Zadejte číslo." }).int("Zadejte celé číslo.").min(0, "Stav nesmí být záporný."),
  note: optionalText(500),
});

export const orderSchema = z.object({
  customerId: z.coerce.number().int().positive("Vyberte zákazníka."),
  note: optionalText(1000),
  lines: z
    .array(z.object({ productId: z.coerce.number().int().positive(), quantity }))
    .min(1, "Přidejte alespoň jednu položku."),
});
