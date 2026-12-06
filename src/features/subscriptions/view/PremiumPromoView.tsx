import { useContext, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Award } from "react-native-feather";
import { ThemeProvider, useTheme } from "styled-components/native";
import { darkTheme } from "@/src/global/theme";
import { GlobalSubscriptionContext } from "@/src/context/subscriptionContext";
import { GlobalUserContext } from "@/src/context/userContext";
import { hasActiveSubscription, premiumDestination } from "../model/premiumAccess";
import { promoNextRoute } from "../model/resolveLaunchDestination";
import * as S from "./premiumPromoStyles";

const promoBackground = require("../../../../assets/img/bg.jpg");

const benefits = [
  "premium_promo_benefit_ads",
  "premium_promo_benefit_history",
  "premium_promo_benefit_budget",
] as const;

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

  const openPlans = () => {
    router.push(premiumDestination(Boolean(currentUser?.user.isAnonymous)));
  };

  useEffect(() => {
    if (subscriber) continueToApp();
  }, [subscriber]);

  if (subscriber) return null;

  return (
    <ThemeProvider theme={darkTheme}>
      <PromoContent
        title={t("premium_promo_title")}
        subtitle={t("premium_promo_subtitle")}
        cta={t("premium_promo_cta")}
        skip={t("premium_promo_skip")}
        benefits={benefits.map((key) => t(key))}
        onOpenPlans={openPlans}
        onSkip={continueToApp}
      />
    </ThemeProvider>
  );
};

type PromoContentProps = {
  title: string;
  subtitle: string;
  cta: string;
  skip: string;
  benefits: string[];
  onOpenPlans: () => void;
  onSkip: () => void;
};

const PromoContent = ({
  title,
  subtitle,
  cta,
  skip,
  benefits,
  onOpenPlans,
  onSkip,
}: PromoContentProps) => {
  const theme = useTheme();

  return (
    <S.PromoScreen>
      <S.BackgroundImage source={promoBackground} resizeMode="cover" />
      <SafeAreaView style={{ flex: 1 }}>
        <S.PromoSafeArea>
          <S.TopBar>
            <S.CloseButton
              onPress={onSkip}
              accessibilityRole="button"
              accessibilityLabel={skip}
            >
              <S.CloseGlyph style={{ color: theme.textColor }}>×</S.CloseGlyph>
            </S.CloseButton>
          </S.TopBar>
          <S.PromoBody>
            <S.AwardBadge>
              <Award
                width={28}
                height={28}
                stroke={theme.primaryColor}
                strokeWidth={1.5}
              />
            </S.AwardBadge>
            <S.PromoTitle>{title}</S.PromoTitle>
            <S.PromoSubtitle>{subtitle}</S.PromoSubtitle>
            <S.BenefitList>
              {benefits.map((benefit) => (
                <S.BenefitRow key={benefit}>
                  <S.BenefitDot style={{ backgroundColor: theme.primaryColor }} />
                  <S.Benefit>{benefit}</S.Benefit>
                </S.BenefitRow>
              ))}
            </S.BenefitList>
          </S.PromoBody>
          <S.PromoActions>
            <S.PrimaryButton
              style={{ backgroundColor: theme.primaryColor }}
              onPress={onOpenPlans}
            >
              <S.PrimaryButtonText style={{ color: theme.secondaryColor }}>
                {cta}
              </S.PrimaryButtonText>
            </S.PrimaryButton>
            <S.SkipButton onPress={onSkip}>
              <S.SkipText>{skip}</S.SkipText>
            </S.SkipButton>
          </S.PromoActions>
        </S.PromoSafeArea>
      </SafeAreaView>
    </S.PromoScreen>
  );
};
