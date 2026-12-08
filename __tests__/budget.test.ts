import { calculateCurrentListTotal } from "@/src/utils/calculateCurrentListTotal";
import { ListItemType } from "@/src/features/listsManager/model/list";
import {
  calculateBudgetProgress,
  canEditBudget,
  parseBudgetInput,
  resolveBudgetWrite,
} from "@/src/features/listsManager/model/budget";
import { buildDuplicatedList } from "@/src/features/listsManager/model/duplicateList";

describe("list budget", () => {
  it("creates, updates and removes a budget in cents", () => {
    expect(parseBudgetInput("150,50")).toEqual({ ok: true, cents: 15050 });
    expect(parseBudgetInput("90")).toEqual({ ok: true, cents: 9000 });
    expect(resolveBudgetWrite(15050)).toEqual({ action: "set", cents: 15050 });
    expect(resolveBudgetWrite(9000)).toEqual({ action: "set", cents: 9000 });
    expect(resolveBudgetWrite(null)).toEqual({ action: "delete" });
    expect(resolveBudgetWrite(undefined)).toEqual({ action: "omit" });
  });

  it("calculates remaining amount and percent below, at and above the limit", () => {
    expect(calculateBudgetProgress(4000, 10000)).toEqual({
      status: "under",
      remaining: 6000,
      percent: 40,
    });
    expect(calculateBudgetProgress(10000, 10000)).toEqual({
      status: "reached",
      remaining: 0,
      percent: 100,
    });
    expect(calculateBudgetProgress(12500, 10000)).toEqual({
      status: "over",
      remaining: -2500,
      percent: 125,
    });
  });

  it("hides the percent when there is no budget and avoids dividing by zero", () => {
    expect(calculateBudgetProgress(1000, undefined).percent).toBeNull();
    expect(calculateBudgetProgress(1000, null)).toEqual({
      status: "unset",
      remaining: null,
      percent: null,
    });
    expect(calculateBudgetProgress(0, 0)).toEqual({
      status: "reached",
      remaining: 0,
      percent: 0,
    });
    expect(calculateBudgetProgress(500, 0)).toEqual({
      status: "over",
      remaining: -500,
      percent: null,
    });
  });

  it("follows the same total when quantity or price changes", () => {
    const items: ListItemType[] = [
      { id: "1", name: "Arroz", price: 1000, quantity: 1, details: "" },
      { id: "2", name: "Sal", price: 0, quantity: 2, details: "" },
    ];

    const before = calculateBudgetProgress(
      calculateCurrentListTotal(items),
      5000,
    );
    items[0].quantity = 6;
    items[0].price = 1000;
    const after = calculateBudgetProgress(
      calculateCurrentListTotal(items),
      5000,
    );

    expect(before).toMatchObject({ status: "under", remaining: 4000 });
    expect(after).toMatchObject({ status: "over", remaining: -1000 });
  });

  it("rejects empty, invalid, negative and oversized values", () => {
    expect(parseBudgetInput("  ")).toEqual({ ok: false, reason: "empty" });
    expect(parseBudgetInput("abc")).toEqual({ ok: false, reason: "invalid" });
    expect(parseBudgetInput("-10")).toEqual({ ok: false, reason: "negative" });
    expect(parseBudgetInput("1000000")).toEqual({
      ok: false,
      reason: "too_large",
    });
  });

  it("rounds with the same cents conversion used by item prices", () => {
    expect(parseBudgetInput("19.99")).toEqual({ ok: true, cents: 1999 });
    expect(parseBudgetInput("0.30")).toEqual({ ok: true, cents: 30 });
  });

  it("lets the author and collaborators edit the budget", () => {
    const list = { authorId: "author", colaboratorsIds: ["collab"] };
    expect(canEditBudget(list, "author")).toBe(true);
    expect(canEditBudget(list, "collab")).toBe(true);
    expect(canEditBudget(list, "stranger")).toBe(false);
  });

  it("copies the budget when the list is duplicated and drops an empty one", () => {
    const duplicated = buildDuplicatedList({
      id: "list-1",
      title: "Mercado",
      totalPrice: 1000,
      items: [],
      authorId: "author",
      budget: 5000,
      colaboratorsIds: ["collab"],
      purchaseSnapshotId: "purchase-1",
    });

    expect(duplicated.id).toBeUndefined();
    expect(duplicated.purchaseSnapshotId).toBeUndefined();
    expect(duplicated.title).toBe("Mercado_2");
    expect(duplicated.budget).toBe(5000);
    expect(duplicated.colaboratorsIds).toEqual(["collab"]);

    const withoutBudget = buildDuplicatedList({
      id: "list-2",
      title: "Feira_3",
      totalPrice: 0,
      items: [],
      authorId: "author",
      budget: null,
    });

    expect(withoutBudget.title).toBe("Feira_4");
    expect(withoutBudget.budget).toBeUndefined();
  });
});
