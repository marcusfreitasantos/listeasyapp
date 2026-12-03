export const hasActiveSubscription = (
  subscription: { status?: string } | null | undefined,
) => subscription?.status === "active";

export const premiumDestination = (isAnonymous: boolean) =>
  isAnonymous ? "/signup" : "/subscriptions";

export const shouldShowRestorePurchases = (
  devicePlatform: string,
  subscription: { status?: string; platform?: string } | null | undefined,
) => {
  if (devicePlatform !== "ios") return false;

  return !(
    subscription?.status === "active" && subscription.platform === "android"
  );
};
