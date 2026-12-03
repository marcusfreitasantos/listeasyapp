export const hasActiveSubscription = (
  subscription: { status?: string } | null | undefined,
) => subscription?.status === "active";

export const premiumDestination = (isAnonymous: boolean) =>
  isAnonymous ? "/signup" : "/subscriptions";
