import { shouldShowFinishList } from "@/src/features/listContent/model/shouldShowFinishList";

describe("shouldShowFinishList", () => {
  it("stays available for a subscriber until the purchase snapshot exists", () => {
    expect(
      shouldShowFinishList({
        hasItems: true,
        allItemsChecked: true,
        subscriber: true,
        purchaseSnapshotId: null,
      }),
    ).toBe(true);

    expect(
      shouldShowFinishList({
        hasItems: true,
        allItemsChecked: true,
        subscriber: true,
        purchaseSnapshotId: "purchase-1",
      }),
    ).toBe(false);
  });

  it("hides the button for a free user once every item is checked", () => {
    expect(
      shouldShowFinishList({
        hasItems: true,
        allItemsChecked: true,
        subscriber: false,
      }),
    ).toBe(false);

    expect(
      shouldShowFinishList({
        hasItems: true,
        allItemsChecked: false,
        subscriber: false,
      }),
    ).toBe(true);
  });

  it("hides the button when the list has no items", () => {
    expect(
      shouldShowFinishList({
        hasItems: false,
        allItemsChecked: false,
        subscriber: true,
      }),
    ).toBe(false);
  });
});