import { describe, expect, it } from "vitest";
import { lastMonths, monthKey, percentChange, shiftMonth } from "@/lib/domain/period";

describe("měsíce", () => {
  it("určuje měsíc v pražském čase, ne v UTC", () => {
    // 30. 11. 23:30 UTC je v Praze už 1. 12.
    expect(monthKey(new Date("2026-11-30T23:30:00Z"))).toBe("2026-12");
    expect(monthKey(new Date("2026-11-30T22:30:00Z"))).toBe("2026-11");
  });

  it("posouvá měsíce přes přelom roku", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(lastMonths("2026-02", 4)).toEqual(["2025-11", "2025-12", "2026-01", "2026-02"]);
  });

  it("procentní změnu bez základu nepočítá", () => {
    expect(percentChange(120, 100)).toBe(20);
    expect(percentChange(50, 0)).toBeNull();
  });
});
