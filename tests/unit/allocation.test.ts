import { describe, expect, it } from "vitest";
import { allocate, available, planRelease, type WarehouseStock } from "@/lib/domain/allocation";

const hradec = (quantity: number, reserved = 0): WarehouseStock => ({
  warehouseId: 1,
  priority: 1,
  quantity,
  reserved,
});
const garaz = (quantity: number, reserved = 0): WarehouseStock => ({
  warehouseId: 2,
  priority: 2,
  quantity,
  reserved,
});

describe("available", () => {
  it("odečítá rezervované zboží od fyzického stavu", () => {
    expect(available({ quantity: 10, reserved: 3 })).toBe(7);
  });
  it("nikdy nevrací záporné číslo", () => {
    expect(available({ quantity: 2, reserved: 5 })).toBe(0);
  });
});

describe("allocate", () => {
  it("vezme celou položku z hlavního skladu, když stačí", () => {
    expect(allocate(5, [garaz(10), hradec(5)])).toEqual([{ warehouseId: 1, quantity: 5 }]);
  });

  it("dá přednost jednomu skladu před rozdělením, i když není hlavní", () => {
    // Hradec má 3, garáž 10 – celých 5 pokryje jen garáž, objednávka se nedělí.
    expect(allocate(5, [hradec(3), garaz(10)])).toEqual([{ warehouseId: 2, quantity: 5 }]);
  });

  it("rozdělí položku mezi sklady, když jeden nestačí", () => {
    expect(allocate(8, [hradec(5), garaz(4)])).toEqual([
      { warehouseId: 1, quantity: 5 },
      { warehouseId: 2, quantity: 3 },
    ]);
  });

  it("počítá jen s volným (nerezervovaným) zbožím", () => {
    expect(allocate(3, [hradec(5, 4), garaz(2, 0)])).toEqual([
      { warehouseId: 1, quantity: 1 },
      { warehouseId: 2, quantity: 2 },
    ]);
  });

  it("vrátí null, když zásoby dohromady nestačí", () => {
    expect(allocate(10, [hradec(5), garaz(4)])).toBeNull();
  });

  it("vrátí null, když je všechno rezervované", () => {
    expect(allocate(1, [hradec(5, 5)])).toBeNull();
  });

  it("odmítne nulové nebo záporné množství", () => {
    expect(() => allocate(0, [hradec(5)])).toThrow();
    expect(() => allocate(-1, [hradec(5)])).toThrow();
  });
});

describe("planRelease", () => {
  const allocations = [
    { warehouseId: 1, priority: 1, quantity: 5 },
    { warehouseId: 2, priority: 2, quantity: 3 },
  ];

  it("uvolňuje nejdřív z méně preferovaného skladu", () => {
    expect(planRelease(allocations, 2)).toEqual([{ warehouseId: 2, quantity: 2 }]);
  });

  it("při větším snížení pokračuje do hlavního skladu", () => {
    expect(planRelease(allocations, 4)).toEqual([
      { warehouseId: 2, quantity: 3 },
      { warehouseId: 1, quantity: 1 },
    ]);
  });

  it("nedovolí uvolnit víc, než je rezervováno", () => {
    expect(() => planRelease(allocations, 9)).toThrow();
  });
});
