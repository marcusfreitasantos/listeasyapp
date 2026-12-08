import { reaisToCents } from "@/src/utils/convertCurrency";
import { canMutateList, ListAccess } from "@/src/features/purchases/model/purchase";

export const MAX_BUDGET_CENTS = 99999999;

export type BudgetInputResult =
  | { ok: true; cents: number }
  | { ok: false; reason: "empty" | "invalid" | "negative" | "too_large" };

export type BudgetProgress =
  | { status: "unset"; remaining: null; percent: null }
  | {
      status: "under" | "reached" | "over";
      remaining: number;
      percent: number | null;
    };

export type BudgetWrite =
  | { action: "omit" }
  | { action: "set"; cents: number }
  | { action: "delete" };

export const canEditBudget = (list: ListAccess, userId: string) =>
  canMutateList(list, userId);

export const parseBudgetInput = (raw: string): BudgetInputResult => {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, reason: "empty" };
  if (trimmed.startsWith("-")) return { ok: false, reason: "negative" };

  const normalized = trimmed.replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return { ok: false, reason: "invalid" };
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount)) return { ok: false, reason: "invalid" };

  const cents = reaisToCents(amount);
  if (cents > MAX_BUDGET_CENTS) return { ok: false, reason: "too_large" };

  return { ok: true, cents };
};

export const calculateBudgetProgress = (
  totalPrice: number,
  budget?: number | null,
): BudgetProgress => {
  if (typeof budget !== "number" || !Number.isFinite(budget)) {
    return { status: "unset", remaining: null, percent: null };
  }

  const remaining = budget - totalPrice;

  if (budget === 0) {
    if (totalPrice === 0) {
      return { status: "reached", remaining: 0, percent: 0 };
    }
    return { status: "over", remaining, percent: null };
  }

  const percent = Math.round((totalPrice * 100) / budget);

  if (totalPrice > budget) return { status: "over", remaining, percent };
  if (totalPrice === budget) return { status: "reached", remaining: 0, percent };
  return { status: "under", remaining, percent };
};

export const resolveBudgetWrite = (
  budget: number | null | undefined,
): BudgetWrite => {
  if (budget === null) return { action: "delete" };
  if (typeof budget === "number") return { action: "set", cents: budget };
  return { action: "omit" };
};
