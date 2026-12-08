import {
  aggregateSixMonthSpending,
  aggregateSpending,
  comparePeriodTotals,
  getLastSixMonthWindow,
  getPeriodRange,
  previousEquivalentRange,
  spendingAxisMax,
} from "@/src/features/purchases/model/aggregateSpending";
import { PurchaseSnapshot } from "@/src/features/purchases/model/purchase";

const purchase = (
  overrides: Partial<PurchaseSnapshot> & Pick<PurchaseSnapshot, "id" | "completedLocalDate">,
): PurchaseSnapshot => ({
  listId: "list-1",
  title: "Mercado",
  totalPrice: 1000,
  authorId: "author-1",
  completedByUserId: "author-1",
  ...overrides,
});

describe("spending reports", () => {
  const today = new Date(2026, 11, 3, 23, 30);

  it("keeps the local day when the UTC day is different", () => {
    const range = getPeriodRange("last7", today);
    expect(range.end).toBe("2026-12-03");
    expect(range.start).toBe("2026-11-27");

    if (today.getTimezoneOffset() !== 0) {
      expect(today.toISOString().slice(0, 10)).not.toBe("2026-12-03");
    }
  });

  it("includes purchases on the range boundaries and ignores the day before", () => {
    const range = getPeriodRange("last7", today);
    const report = aggregateSpending(
      [
        purchase({ id: "inside-start", completedLocalDate: range.start, totalPrice: 100 }),
        purchase({ id: "inside-end", completedLocalDate: range.end, totalPrice: 200 }),
        purchase({ id: "outside", completedLocalDate: "2026-11-26", totalPrice: 900 }),
      ],
      range,
    );

    expect(report.total).toBe(300);
    expect(report.included).toBe(2);
    expect(report.days).toEqual([
      { date: "2026-11-27", total: 100 },
      { date: "2026-12-03", total: 200 },
    ]);
  });

  it("compares this month with the previous window of the same length", () => {
    const current = getPeriodRange("thisMonth", today);
    const previous = previousEquivalentRange(current);

    expect(current).toEqual({ start: "2026-12-01", end: "2026-12-03" });
    expect(previous).toEqual({ start: "2026-11-28", end: "2026-11-30" });

    const currentReport = aggregateSpending(
      [
        purchase({ id: "now", completedLocalDate: "2026-12-02", totalPrice: 1500 }),
        purchase({ id: "before", completedLocalDate: "2026-11-29", totalPrice: 500 }),
        purchase({ id: "too-old", completedLocalDate: "2026-11-01", totalPrice: 8000 }),
      ],
      current,
    );
    const previousReport = aggregateSpending(
      [
        purchase({ id: "before", completedLocalDate: "2026-11-29", totalPrice: 500 }),
      ],
      previous,
    );

    expect(currentReport.total).toBe(1500);
    expect(previousReport.total).toBe(500);
    expect(comparePeriodTotals(currentReport.total, previousReport.total)).toEqual({
      difference: 1000,
      percentChange: 200,
    });
  });

  it("uses the full previous calendar month as its own filter", () => {
    expect(getPeriodRange("previousMonth", today)).toEqual({
      start: "2026-11-01",
      end: "2026-11-30",
    });
  });

  it("does not treat an incomplete record as money spent", () => {
    const range = getPeriodRange("thisMonth", today);
    const report = aggregateSpending(
      [
        purchase({
          id: "legacy",
          completedLocalDate: "2026-12-01",
          totalPrice: undefined,
        }),
        purchase({
          id: "valid",
          completedLocalDate: "2026-12-01",
          totalPrice: 400,
        }),
      ],
      range,
    );

    expect(report.total).toBe(400);
    expect(report.incompleteCount).toBe(1);
    expect(report.days).toEqual([{ date: "2026-12-01", total: 400 }]);
  });

  it("returns an empty report and skips a percent when the previous period is zero", () => {
    const range = getPeriodRange("last30", today);
    const report = aggregateSpending([], range);

    expect(report).toMatchObject({ total: 0, included: 0, incompleteCount: 0, days: [] });
    expect(comparePeriodTotals(0, 0)).toEqual({
      difference: 0,
      percentChange: null,
    });
    expect(comparePeriodTotals(1000, 0).percentChange).toBeNull();
  });

  it("sums purchases that share a local day", () => {
    const range = { start: "2026-12-03", end: "2026-12-03" };
    const report = aggregateSpending(
      [
        purchase({ id: "a", completedLocalDate: "2026-12-03", totalPrice: 10 }),
        purchase({ id: "b", completedLocalDate: "2026-12-03", totalPrice: 15 }),
      ],
      range,
    );

    expect(report.total).toBe(25);
    expect(report.days).toEqual([{ date: "2026-12-03", total: 25 }]);
  });
});

describe("six month spending", () => {
  const today = new Date(2026, 11, 5, 23, 30);

  const item = (id: string, quantity: number) => ({
    id,
    name: id,
    price: 100,
    quantity,
    details: "",
  });

  it("always covers the current month and the five months before it", () => {
    expect(getLastSixMonthWindow(today)).toEqual({
      range: { start: "2026-07-01", end: "2026-12-05" },
      months: [
        "2026-07",
        "2026-08",
        "2026-09",
        "2026-10",
        "2026-11",
        "2026-12",
      ],
    });

    expect(getLastSixMonthWindow(new Date(2026, 0, 15)).months).toEqual([
      "2025-08",
      "2025-09",
      "2025-10",
      "2025-11",
      "2025-12",
      "2026-01",
    ]);
  });

  it("keeps empty months, ignores purchases outside the window, and sums quantities", () => {
    const report = aggregateSixMonthSpending(
      [
        purchase({
          id: "opening-day",
          completedLocalDate: "2026-07-01",
          totalPrice: 10000,
          items: [item("rice", 2), item("beans", 3)],
        }),
        purchase({
          id: "before-window",
          completedLocalDate: "2026-06-30",
          totalPrice: 90000,
          items: [item("old", 8)],
        }),
        purchase({
          id: "closing-day",
          completedLocalDate: "2026-12-05",
          totalPrice: 5000,
          items: [item("bread", 1)],
        }),
        purchase({
          id: "after-window",
          completedLocalDate: "2026-12-06",
          totalPrice: 7000,
          items: [item("future", 4)],
        }),
        purchase({
          id: "same-month",
          completedLocalDate: "2026-12-02",
          totalPrice: 2500,
          items: [item("milk", 1)],
        }),
        purchase({
          id: "incomplete",
          completedLocalDate: "2026-08-10",
          totalPrice: undefined,
          items: [item("unpriced", 4)],
        }),
        purchase({
          id: "no-items",
          completedLocalDate: "2026-09-01",
          totalPrice: 3000,
        }),
      ],
      today,
    );

    expect(report.months).toEqual([
      { month: "2026-07", total: 10000 },
      { month: "2026-08", total: 0 },
      { month: "2026-09", total: 3000 },
      { month: "2026-10", total: 0 },
      { month: "2026-11", total: 0 },
      { month: "2026-12", total: 7500 },
    ]);
    expect(report.total).toBe(20500);
    expect(report.itemCount).toBe(11);
    expect(report.incompleteCount).toBe(1);
    expect(report.average).toBe(20500 / 6);
    expect(report.trend).toBe("down");
  });

  it("describes the recent half as higher, lower, or equal", () => {
    const up = aggregateSixMonthSpending(
      [
        purchase({
          id: "early",
          completedLocalDate: "2026-07-02",
          totalPrice: 1000,
        }),
        purchase({
          id: "late",
          completedLocalDate: "2026-12-02",
          totalPrice: 4000,
        }),
      ],
      today,
    );
    const down = aggregateSixMonthSpending(
      [
        purchase({
          id: "early",
          completedLocalDate: "2026-07-02",
          totalPrice: 4000,
        }),
        purchase({
          id: "late",
          completedLocalDate: "2026-12-02",
          totalPrice: 1000,
        }),
      ],
      today,
    );
    const flat = aggregateSixMonthSpending(
      [
        purchase({
          id: "early",
          completedLocalDate: "2026-08-02",
          totalPrice: 2000,
        }),
        purchase({
          id: "late",
          completedLocalDate: "2026-11-02",
          totalPrice: 2000,
        }),
      ],
      today,
    );

    expect(up.trend).toBe("up");
    expect(down.trend).toBe("down");
    expect(flat.trend).toBe("flat");
    expect(aggregateSixMonthSpending([], today).trend).toBe("flat");
    expect(aggregateSixMonthSpending([], today).average).toBe(0);
  });

  it("rounds the chart scale up to the next 100 currency units", () => {
    expect(spendingAxisMax([0, 0, 0, 0, 0, 0])).toBe(0);
    expect(spendingAxisMax([2500])).toBe(10000);
    expect(spendingAxisMax([10000])).toBe(10000);
    expect(spendingAxisMax([10001])).toBe(20000);
  });
});
