import { completionIdAfterAttempt, takeCompletionId } from "@/src/features/purchases/model/completionAttempt";
import {
  hasActiveSubscription,
  historyMenuRoute,
  premiumDestination,
  shouldShowRestorePurchases,
} from "@/src/features/subscriptions/model/premiumAccess";

describe("purchase completion attempt", () => {
  it("reuses the pending id when the previous save failed", () => {
    const created = takeCompletionId(null, () => "generated");
    expect(created).toBe("generated");
    expect(completionIdAfterAttempt(false, created)).toBe("generated");
    expect(takeCompletionId("generated", () => "other")).toBe("generated");
  });

  it("clears the id after a successful save so the next completion is new", () => {
    expect(completionIdAfterAttempt(true, "generated")).toBeNull();
    expect(takeCompletionId(null, () => "next")).toBe("next");
  });
});

describe("premium access", () => {
  it("treats only an active subscription as premium", () => {
    expect(hasActiveSubscription({ status: "active" })).toBe(true);
    expect(hasActiveSubscription({ status: "inactive" })).toBe(false);
    expect(hasActiveSubscription(null)).toBe(false);
  });

  it("opens the promo instead of history when there is no active subscription", () => {
    expect(historyMenuRoute(true)).toBe("purchaseHistory");
    expect(historyMenuRoute(false)).toBe("/premium-promo");
  });

  it("sends anonymous users to signup and accounts to the existing plans screen", () => {
    expect(premiumDestination(true)).toBe("/signup");
    expect(premiumDestination(false)).toBe("/subscriptions");
  });

  it("hides restore purchases for an active Android subscription", () => {
    expect(
      shouldShowRestorePurchases("android", {
        status: "active",
        platform: "android",
      }),
    ).toBe(false);
    expect(
      shouldShowRestorePurchases("ios", {
        status: "active",
        platform: "android",
      }),
    ).toBe(false);
    expect(shouldShowRestorePurchases("ios", null)).toBe(true);
    expect(
      shouldShowRestorePurchases("ios", {
        status: "active",
        platform: "ios",
      }),
    ).toBe(true);
  });
});
