/**
 * Porušení obchodního pravidla (např. nedostatek zásob). Zpráva je určená přímo uživateli,
 * prezentační vrstva ji zobrazí ve formuláři.
 */
export class BusinessRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BusinessRuleError";
  }
}

export class NotFoundError extends Error {
  constructor(what: string) {
    super(`${what} neexistuje.`);
    this.name = "NotFoundError";
  }
}

export class InsufficientStockError extends BusinessRuleError {
  constructor(
    public readonly productLabel: string,
    public readonly requested: number,
    public readonly available: number,
  ) {
    super(
      `Nedostatek zásob: ${productLabel} – požadováno ${requested} ks, volných je jen ${available} ks.`,
    );
    this.name = "InsufficientStockError";
  }
}
