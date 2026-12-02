import { BusinessRuleError } from "@/lib/domain/errors";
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
  const [byCategory, total] = await Promise.all([
    reportRepo.turnoverByCategory(exec, from, to),
    reportRepo.totalTurnover(exec, from, to),
  ]);
  return { byCategory, total };
}

/** Data pro úvodní stránku. */
export async function getDashboard() {
  const exec = db();
  const [reorder, statusCounts, recentOrders] = await Promise.all([
    getProductsToReorder(),
    reportRepo.orderCountsByStatus(exec),
    orderRepo.listOrders(exec, { limit: 8 }),
  ]);
  const counts = Object.fromEntries(statusCounts.map((s) => [s.status, s.count]));
  return {
    reorder,
    recentOrders,
    counts: {
      NEW: counts.NEW ?? 0,
      PAID: counts.PAID ?? 0,
      SHIPPED: counts.SHIPPED ?? 0,
      CANCELLED: counts.CANCELLED ?? 0,
    },
  };
}
