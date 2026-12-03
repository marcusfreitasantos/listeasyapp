export type SubscriptionCheck = "active" | "inactive" | "unknown";

export type LaunchDestination =
  | { type: "promo"; next: "/lists" | "/invitations" }
  | { type: "lists" }
  | { type: "invitations" };

export const resolveLaunchDestination = ({
  subscriptionStatus,
  hasPendingInvites,
  promoAlreadyShown,
}: {
  subscriptionStatus: SubscriptionCheck;
  hasPendingInvites: boolean;
  promoAlreadyShown: boolean;
}): LaunchDestination => {
  if (subscriptionStatus === "active" || promoAlreadyShown) {
    return hasPendingInvites ? { type: "invitations" } : { type: "lists" };
  }

  return {
    type: "promo",
    next: hasPendingInvites ? "/invitations" : "/lists",
  };
};

export const promoNextRoute = (next: string | string[] | undefined) => {
  const value = Array.isArray(next) ? next[0] : next;
  return value === "/invitations" ? "/invitations" : "/lists";
};
