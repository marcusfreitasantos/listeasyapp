let promoShownThisSession = false;
let navigationClaimedForUid: string | null = null;

export const hasShownPremiumPromo = () => promoShownThisSession;

export const markPremiumPromoShown = () => {
  promoShownThisSession = true;
};

export const beginLaunchRedirect = (userId: string) => {
  if (!userId || navigationClaimedForUid === userId) return false;
  navigationClaimedForUid = userId;
  return true;
};

export const releaseLaunchRedirect = () => {
  navigationClaimedForUid = null;
};

export const resetPremiumPromoSession = () => {
  promoShownThisSession = false;
  navigationClaimedForUid = null;
};
