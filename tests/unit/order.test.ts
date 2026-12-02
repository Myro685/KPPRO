import { describe, expect, it } from "vitest";
import {
  assertEditable,
  assertTransition,
  canTransition,
  isEditable,
  normalizeOrderLines,
  orderTotal,
} from "@/lib/domain/order";

describe("přechody stavů objednávky", () => {
  it("povolí zaplacení a expedici nové objednávky", () => {
    expect(canTransition("NEW", "PAID")).toBe(true);
    expect(canTransition("PAID", "SHIPPED")).toBe(true);
  });

  it("povolí expedici bez zaplacení (dobírka)", () => {
    expect(canTransition("NEW", "SHIPPED")).toBe(true);
  });

  it("nedovolí změnit expedovanou ani zrušenou objednávku", () => {
    expect(canTransition("SHIPPED", "CANCELLED")).toBe(false);
    expect(canTransition("CANCELLED", "NEW")).toBe(false);
    expect(() => assertTransition("SHIPPED", "PAID")).toThrow(/nelze převést/);
  });
});

describe("úpravy objednávky", () => {
  it("jde upravovat i po zaplacení, ale ne po expedici", () => {
    expect(isEditable("NEW")).toBe(true);
    expect(isEditable("PAID")).toBe(true);
    expect(isEditable("SHIPPED")).toBe(false);
    expect(() => assertEditable("CANCELLED")).toThrow();
  });
});

describe("normalizeOrderLines", () => {
  it("sloučí opakovaný produkt do jedné položky", () => {
    expect(
      normalizeOrderLines([
        { productId: 2, quantity: 1 },
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ]),
    ).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 4 },
    ]);
  });

  it("odmítne prázdnou objednávku", () => {
    expect(() => normalizeOrderLines([])).toThrow(/alespoň jednu/);
  });

  it("odmítne nulové nebo desetinné množství", () => {
    expect(() => normalizeOrderLines([{ productId: 1, quantity: 0 }])).toThrow();
    expect(() => normalizeOrderLines([{ productId: 1, quantity: 1.5 }])).toThrow();
  });
});

describe("orderTotal", () => {
  it("sečte položky podle ceny v objednávce a zaokrouhlí na haléře", () => {
    expect(
      orderTotal([
        { quantity: 3, unitPrice: 199.9 },
        { quantity: 1, unitPrice: 0.1 },
      ]),
    ).toBe(599.8);
  });
});
