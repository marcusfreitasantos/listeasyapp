import {
  formatLocalDate,
  parseLocalDate,
} from "@/src/utils/formatPurchaseDate";
import { hasUsableTotal, PurchaseSnapshot } from "./purchase";

export type SpendingPeriod =
  | "last7"
  | "last30"
  | "thisMonth"
  | "previousMonth";

export type DateRange = {
  start: string;
  end: string;
};

const startOfLocalDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addLocalDays = (date: Date, days: number) => {
  const next = startOfLocalDay(date);
  next.setDate(next.getDate() + days);
  return next;
};

export const inclusiveDayCount = (range: DateRange) => {
  const start = parseLocalDate(range.start);
  const end = parseLocalDate(range.end);
  const utcStart = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((utcEnd - utcStart) / 86400000) + 1;
};

export const getPeriodRange = (
  period: SpendingPeriod,
  today: Date,
): DateRange => {
  const localToday = startOfLocalDay(today);

  if (period === "last7") {
    return {
      start: formatLocalDate(addLocalDays(localToday, -6)),
      end: formatLocalDate(localToday),
    };
  }

  if (period === "last30") {
    return {
      start: formatLocalDate(addLocalDays(localToday, -29)),
      end: formatLocalDate(localToday),
    };
  }

  if (period === "thisMonth") {
    return {
      start: formatLocalDate(
        new Date(localToday.getFullYear(), localToday.getMonth(), 1),
      ),
      end: formatLocalDate(localToday),
    };
  }

  const previousMonthStart = new Date(
    localToday.getFullYear(),
    localToday.getMonth() - 1,
    1,
  );
  const previousMonthEnd = new Date(
    localToday.getFullYear(),
    localToday.getMonth(),
    0,
  );

  return {
    start: formatLocalDate(previousMonthStart),
    end: formatLocalDate(previousMonthEnd),
  };
};

export const previousEquivalentRange = (range: DateRange): DateRange => {
  const length = inclusiveDayCount(range);
  const previousEnd = addLocalDays(parseLocalDate(range.start), -1);
  const previousStart = addLocalDays(previousEnd, -(length - 1));

  return {
    start: formatLocalDate(previousStart),
    end: formatLocalDate(previousEnd),
  };
};

const isInsideRange = (date: string, range: DateRange) =>
  date >= range.start && date <= range.end;

export type SpendingReport = {
  total: number;
  included: number;
  incompleteCount: number;
  days: { date: string; total: number }[];
};

export const aggregateSpending = (
  purchases: PurchaseSnapshot[],
  range: DateRange,
): SpendingReport => {
  let total = 0;
  let included = 0;
  let incompleteCount = 0;
  const byDay = new Map<string, number>();

  for (const purchase of purchases) {
    if (
      !purchase.completedLocalDate ||
      !isInsideRange(purchase.completedLocalDate, range)
    ) {
      continue;
    }

    if (!hasUsableTotal(purchase)) {
      incompleteCount += 1;
      continue;
    }

    total += purchase.totalPrice;
    included += 1;
    byDay.set(
      purchase.completedLocalDate,
      (byDay.get(purchase.completedLocalDate) ?? 0) + purchase.totalPrice,
    );
  }

  return {
    total,
    included,
    incompleteCount,
    days: [...byDay.entries()]
      .sort((left, right) => left[0].localeCompare(right[0]))
      .map(([date, dayTotal]) => ({ date, total: dayTotal })),
  };
};

export const comparePeriodTotals = (
  currentTotal: number,
  previousTotal: number,
) => {
  const difference = currentTotal - previousTotal;

  if (previousTotal === 0) {
    return { difference, percentChange: null as number | null };
  }

  return {
    difference,
    percentChange: Math.round((difference * 100) / previousTotal),
  };
};

const SIX_MONTHS = 6;
const HALF_WINDOW = 3;
const CURRENCY_MINOR_UNITS = 100;
export const SPENDING_GRID_STEP = 100 * CURRENCY_MINOR_UNITS;

export type SpendingTrend = "up" | "down" | "flat";

export type MonthlySpending = {
  month: string;
  total: number;
};

export type SixMonthSpending = {
  range: DateRange;
  months: MonthlySpending[];
  total: number;
  itemCount: number;
  incompleteCount: number;
  average: number;
  trend: SpendingTrend;
};

const monthKey = (year: number, monthIndex: number) => {
  const month = String(monthIndex + 1).padStart(2, "0");
  return `${year}-${month}`;
};

export const getLastSixMonthWindow = (today: Date) => {
  const localToday = startOfLocalDay(today);
  const months = Array.from({ length: SIX_MONTHS }, (_, index) => {
    const monthDate = new Date(
      localToday.getFullYear(),
      localToday.getMonth() - (SIX_MONTHS - 1 - index),
      1,
    );
    return monthKey(monthDate.getFullYear(), monthDate.getMonth());
  });

  return {
    range: {
      start: `${months[0]}-01`,
      end: formatLocalDate(localToday),
    },
    months,
  };
};

const itemQuantity = (purchase: PurchaseSnapshot) =>
  purchase.items?.reduce((sum, item) => {
    if (typeof item.quantity !== "number" || !Number.isFinite(item.quantity)) {
      return sum;
    }
    return sum + item.quantity;
  }, 0) ?? 0;

const spendingTrend = (months: MonthlySpending[]): SpendingTrend => {
  const earlier = months
    .slice(0, HALF_WINDOW)
    .reduce((sum, month) => sum + month.total, 0);
  const recent = months
    .slice(HALF_WINDOW)
    .reduce((sum, month) => sum + month.total, 0);

  if (recent > earlier) return "up";
  if (recent < earlier) return "down";
  return "flat";
};

export const aggregateSixMonthSpending = (
  purchases: PurchaseSnapshot[],
  today: Date,
): SixMonthSpending => {
  const window = getLastSixMonthWindow(today);
  const totals = new Map(window.months.map((month) => [month, 0]));
  let total = 0;
  let itemCount = 0;
  let incompleteCount = 0;

  for (const purchase of purchases) {
    if (
      !purchase.completedLocalDate ||
      !isInsideRange(purchase.completedLocalDate, window.range)
    ) {
      continue;
    }

    itemCount += itemQuantity(purchase);

    if (!hasUsableTotal(purchase)) {
      incompleteCount += 1;
      continue;
    }

    const month = purchase.completedLocalDate.slice(0, 7);
    if (!totals.has(month)) continue;

    total += purchase.totalPrice;
    totals.set(month, (totals.get(month) ?? 0) + purchase.totalPrice);
  }

  const months = window.months.map((month) => ({
    month,
    total: totals.get(month) ?? 0,
  }));

  return {
    range: window.range,
    months,
    total,
    itemCount,
    incompleteCount,
    average: total / SIX_MONTHS,
    trend: spendingTrend(months),
  };
};

export const spendingAxisMax = (monthTotals: number[]) => {
  const peak = Math.max(0, ...monthTotals, 0);
  if (peak === 0) return 0;
  return Math.ceil(peak / SPENDING_GRID_STEP) * SPENDING_GRID_STEP;
};
