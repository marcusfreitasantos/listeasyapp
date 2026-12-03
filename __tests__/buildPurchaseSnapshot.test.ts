import { ListEntityType } from "@/src/features/listsManager/model/list";
import { buildPurchaseSnapshot } from "@/src/features/purchases/model/buildPurchaseSnapshot";
import { formatLocalDate } from "@/src/features/purchases/model/completedLocalDate";
import {
  canReadPurchase,
  isCompletedPurchase,
} from "@/src/features/purchases/model/purchase";

const completedOn = new Date(2026, 11, 3, 22, 30);

const list = (): ListEntityType => ({
  id: "list-1",
  title: "Mercado",
  totalPrice: 2500,
  items: [
    {
      id: "item-1",
      name: "Arroz",
      price: 1000,
      quantity: 2,
      details: "",
      checked: true,
    },
    {
      id: "item-2",
      name: "Feijão",
      price: 0,
      quantity: 1,
      details: "sem preço",
    },
  ],
  authorId: "author-1",
  colaboratorsIds: ["collab-1"],
  budget: 5000,
});

describe("buildPurchaseSnapshot", () => {
  it("records the whole list at completion, including items without a price", () => {
    const snapshot = buildPurchaseSnapshot({
      id: "purchase-1",
      list: list(),
      completedByUserId: "author-1",
      completedOn,
    });

    expect(snapshot).toMatchObject({
      id: "purchase-1",
      listId: "list-1",
      title: "Mercado",
      totalPrice: 2000,
      budget: 5000,
      authorId: "author-1",
      colaboratorsIds: ["collab-1"],
      completedByUserId: "author-1",
      completedLocalDate: "2026-12-03",
    });
    expect(snapshot.items).toHaveLength(2);
    expect(isCompletedPurchase(snapshot)).toBe(true);
  });

  it("does not treat an open list as a completed purchase", () => {
    expect(isCompletedPurchase(list())).toBe(false);
  });

  it("keeps the snapshot unchanged after the active list is edited", () => {
    const activeList = list();
    const snapshot = buildPurchaseSnapshot({
      id: "purchase-1",
      list: activeList,
      completedByUserId: "collab-1",
      completedOn,
    });

    activeList.title = "Mercado editado";
    activeList.items[0].price = 1;
    activeList.items.push({
      id: "item-3",
      name: "Leite",
      price: 400,
      quantity: 1,
      details: "",
    });

    expect(snapshot.title).toBe("Mercado");
    expect(snapshot.items).toHaveLength(2);
    expect(snapshot.items?.[0].price).toBe(1000);
    expect(snapshot.totalPrice).toBe(2000);
  });

  it("stores the local calendar date instead of the UTC day", () => {
    const localDay = new Date(2026, 11, 3, 12, 0);
    expect(formatLocalDate(localDay)).toBe("2026-12-03");

    const offsetMinutes = localDay.getTimezoneOffset();
    const boundary =
      offsetMinutes > 0
        ? new Date(2026, 11, 3, 23, 30)
        : new Date(2026, 11, 3, 0, 30);

    expect(formatLocalDate(boundary)).toBe("2026-12-03");
    if (offsetMinutes !== 0) {
      expect(boundary.toISOString().slice(0, 10)).not.toBe("2026-12-03");
    }
  });

  it("rejects a completion from a user who cannot edit the list", () => {
    expect(() =>
      buildPurchaseSnapshot({
        id: "purchase-1",
        list: list(),
        completedByUserId: "stranger",
        completedOn,
      }),
    ).toThrow("Not allowed to complete this list");
  });

  it("lets the author and collaborators read the purchase and hides it from others", () => {
    const snapshot = buildPurchaseSnapshot({
      id: "purchase-1",
      list: list(),
      completedByUserId: "author-1",
      completedOn,
    });

    expect(canReadPurchase(snapshot, "author-1")).toBe(true);
    expect(canReadPurchase(snapshot, "collab-1")).toBe(true);
    expect(canReadPurchase(snapshot, "stranger")).toBe(false);
    expect(canReadPurchase(snapshot, "")).toBe(false);
  });
});
