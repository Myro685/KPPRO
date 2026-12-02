import { describe, expect, it } from "vitest";
import { assertTransfer, inventoryDifference, stockHealth } from "@/lib/domain/stock";

describe("inventoryDifference", () => {
  it("vrátí manko jako zápornou změnu", () => {
    expect(inventoryDifference({ quantity: 20, reserved: 0 }, 17)).toBe(-3);
  });

  it("vrátí přebytek jako kladnou změnu", () => {
    expect(inventoryDifference({ quantity: 5, reserved: 0 }, 8)).toBe(3);
  });

  it("nedovolí napočítat méně, než drží objednávky", () => {
    expect(() => inventoryDifference({ quantity: 10, reserved: 4 }, 3)).toThrow(/rezervované/);
  });

  it("nedovolí záporný stav", () => {
    expect(() => inventoryDifference({ quantity: 10, reserved: 0 }, -1)).toThrow();
  });
});

describe("assertTransfer", () => {
  const source = { quantity: 10, reserved: 4 };

  it("povolí přesun volného zboží", () => {
    expect(() => assertTransfer(2, 1, 6, source)).not.toThrow();
  });

  it("nedovolí přesunout rezervované zboží", () => {
    expect(() => assertTransfer(2, 1, 7, source)).toThrow(/nejvýš 6/);
  });

  it("nedovolí přesun do stejného skladu", () => {
    expect(() => assertTransfer(1, 1, 1, source)).toThrow(/různé/);
  });
});

describe("stockHealth", () => {
  it("rozliší vyprodáno, pod minimem a v pořádku", () => {
    expect(stockHealth(0, 5)).toBe("OUT");
    expect(stockHealth(3, 5)).toBe("LOW");
    expect(stockHealth(5, 5)).toBe("OK");
  });
});
