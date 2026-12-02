import { BusinessRuleError } from "@/lib/domain/errors";
import { lastMonths, monthKey } from "@/lib/domain/period";
import { db } from "@/lib/repositories/executor";
import * as orderRepo from "@/lib/repositories/orderRepository";
import * as reportRepo from "@/lib/repositories/reportRepository";
import { getProductsToReorder } from "./stockService";

/** Hranice kalendářního měsíce [od, do). */
export function monthRange(year: number, month: number): { from: Date; to: Date } {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new BusinessRuleError("Neplatný měsíc.");
  }
  return { from: new Date(year, month - 1, 1), to: new Date(year, month, 1) };
}

/** Obrat po kategoriích za měsíc – „co mě živí“. Počítají se jen expedované objednávky. */
export async function getMonthlyTurnover(year: number, month: number) {
  const { from, to } = monthRange(year, month);
  const exec = db();
  const prev = monthRange(month === 1 ? year - 1 : year, month === 1 ? 12 : month - 1);
  const [byCategory, total, prevByCategory, prevTotal] = await Promise.all([
    reportRepo.turnoverByCategory(exec, from, to),
    reportRepo.totalTurnover(exec, from, to),
    reportRepo.turnoverByCategory(exec, prev.from, prev.to),
    reportRepo.totalTurnover(exec, prev.from, prev.to),
  ]);
  const prevRevenue = new Map(prevByCategory.map((r) => [r.categoryId, r.revenue]));
  return {
    byCategory: byCategory.map((r) => ({ ...r, prevRevenue: prevRevenue.get(r.categoryId) ?? 0 })),
    total,
    prevTotal,
  };
}

const TREND_MONTHS = 6;

/** Obrat po měsících za posledních `months` měsíců včetně aktuálního (chybějící měsíce = 0). */
export async function getTurnoverTrend(months = TREND_MONTHS, now = new Date()) {
  const keys = lastMonths(monthKey(now), months);
  // Rezerva jednoho měsíce navíc – přesné hranice řeší klíč měsíce v pražském čase.
  const from = new Date(now.getFullYear(), now.getMonth() - months, 1);
  const rows = await reportRepo.turnoverByMonth(db(), from);
  const byMonth = new Map(rows.map((r) => [r.month, r]));
  return keys.map((month) => ({
    month,
    revenue: byMonth.get(month)?.revenue ?? 0,
    orderCount: byMonth.get(month)?.orderCount ?? 0,
  }));
}

/** Data pro úvodní stránku: KPI se srovnáním, trend obratu, fronta k expedici, co doobjednat. */
export async function getDashboard() {
  const exec = db();
  const generatedAt = new Date();
  const [reorder, statusCounts, waiting, trend] = await Promise.all([
    getProductsToReorder(),
    reportRepo.orderCountsByStatus(exec),
    orderRepo.listOrders(exec, { statuses: ["NEW", "PAID"], oldestFirst: true, limit: 8 }),
    getTurnoverTrend(TREND_MONTHS, generatedAt),
  ]);
  const counts = Object.fromEntries(statusCounts.map((s) => [s.status, s.count]));
  const thisMonth = trend[trend.length - 1];
  const lastMonth = trend[trend.length - 2];
  return {
    generatedAt,
    reorder,
    outOfStock: reorder.filter((p) => p.health === "OUT").length,
    waiting,
    trend,
    thisMonth,
    lastMonth,
    counts: {
      NEW: counts.NEW ?? 0,
      PAID: counts.PAID ?? 0,
      SHIPPED: counts.SHIPPED ?? 0,
      CANCELLED: counts.CANCELLED ?? 0,
    },
  };
}
