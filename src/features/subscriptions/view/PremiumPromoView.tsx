import { useContext, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/components/button";
import { GlobalSubscriptionContext } from "@/src/context/subscriptionContext";
import { GlobalUserContext } from "@/src/context/userContext";
import { hasActiveSubscription, premiumDestination } from "../model/premiumAccess";
import { promoNextRoute } from "../model/resolveLaunchDestination";
import * as S from "./premiumPromoStyles";

export const PremiumPromoView = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ next?: string | string[] }>();
  const { currentUser } = useContext(GlobalUserContext);
  const { currentSubscription } = useContext(GlobalSubscriptionContext);
  const nextRoute = promoNextRoute(params.next);
  const subscriber = hasActiveSubscription(currentSubscription);

  const continueToApp = () => {
    router.replace(nextRoute);
  };

  useEffect(() => {
    if (subscriber) continueToApp();
  }, [subscriber]);

  if (subscriber) return null;

  return (
    <S.PromoScreen>
      <S.PromoTitle>{t("premium_promo_title")}</S.PromoTitle>
      <S.PromoSubtitle>{t("premium_promo_subtitle")}</S.PromoSubtitle>
      <S.Benefit>{t("premium_promo_benefit_ads")}</S.Benefit>
      <S.Benefit>{t("premium_promo_benefit_history")}</S.Benefit>
      <S.Benefit>{t("premium_promo_benefit_budget")}</S.Benefit>
      <S.PromoActions>
        <Button
          btnText={t("premium_promo_cta")}
          onPress={() =>
            router.push(
              premiumDestination(Boolean(currentUser?.user.isAnonymous)),
            )
          }
        />
        <Button
          btnText={t("premium_promo_skip")}
          btnStyle="outline"
          onPress={continueToApp}
        />
      </S.PromoActions>
    </S.PromoScreen>
  );
};
