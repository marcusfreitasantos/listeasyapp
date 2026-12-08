import {
  beginLaunchRedirect,
  hasShownPremiumPromo,
  markPremiumPromoShown,
  releaseLaunchRedirect,
  resetPremiumPromoSession,
} from "@/src/features/subscriptions/model/premiumPromoSession";
import {
  promoNextRoute,
  resolveLaunchDestination,
} from "@/src/features/subscriptions/model/resolveLaunchDestination";

describe("premium launch", () => {
  beforeEach(() => {
    resetPremiumPromoSession();
  });

  it("shows the offer once per session for a free user and again after a new launch", () => {
    expect(
      resolveLaunchDestination({
        subscriptionStatus: "inactive",
        hasPendingInvites: false,
        promoAlreadyShown: hasShownPremiumPromo(),
      }),
    ).toEqual({ type: "promo", next: "/lists" });

    markPremiumPromoShown();

    expect(
      resolveLaunchDestination({
        subscriptionStatus: "inactive",
        hasPendingInvites: false,
        promoAlreadyShown: hasShownPremiumPromo(),
      }),
    ).toEqual({ type: "lists" });

    resetPremiumPromoSession();

    expect(hasShownPremiumPromo()).toBe(false);
    expect(
      resolveLaunchDestination({
        subscriptionStatus: "inactive",
        hasPendingInvites: false,
        promoAlreadyShown: hasShownPremiumPromo(),
      }),
    ).toEqual({ type: "promo", next: "/lists" });
  });

  it("does not offer the plan to an active subscriber", () => {
    expect(
      resolveLaunchDestination({
        subscriptionStatus: "active",
        hasPendingInvites: false,
        promoAlreadyShown: false,
      }),
    ).toEqual({ type: "lists" });
  });

  it("keeps pending invitations as the next screen after the offer", () => {
    expect(
      resolveLaunchDestination({
        subscriptionStatus: "unknown",
        hasPendingInvites: true,
        promoAlreadyShown: false,
      }),
    ).toEqual({ type: "promo", next: "/invitations" });

    expect(
      resolveLaunchDestination({
        subscriptionStatus: "active",
        hasPendingInvites: true,
        promoAlreadyShown: false,
      }),
    ).toEqual({ type: "invitations" });
  });

  it("does not start a second redirect for the same signed-in user", () => {
    expect(beginLaunchRedirect("user-1")).toBe(true);
    expect(beginLaunchRedirect("user-1")).toBe(false);
    releaseLaunchRedirect();
    expect(beginLaunchRedirect("user-1")).toBe(true);
  });

  it("sends skip to lists unless invitations are the next route", () => {
    expect(promoNextRoute(undefined)).toBe("/lists");
    expect(promoNextRoute("/lists")).toBe("/lists");
    expect(promoNextRoute("/invitations")).toBe("/invitations");
    expect(promoNextRoute(["/invitations"])).toBe("/invitations");
  });
});
