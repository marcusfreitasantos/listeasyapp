import { FlatList } from "react-native-gesture-handler";
import { RefreshControl } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/components/button";
import { ListEmpty } from "@/src/components/listEmpty";
import { LoadingSpinner } from "@/src/components/loadingSpinner";
import { PremiumFeatureNotice } from "@/src/features/subscriptions/components/premiumFeatureNotice";
import { usePurchaseHistoryViewModel } from "../viewModel/usePurchaseHistoryViewModel";
import { PurchaseHistorySection } from "@/src/features/purchases/components/purchaseHistorySection";
import { SpendingReportSection } from "@/src/features/purchases/components/spendingReportSection";
import * as S from "./styles";

export const PurchaseHistoryView = () => {
  const { t, i18n } = useTranslation();
  const {
    subscriber,
    purchases,
    loading,
    loadFailed,
    currency,
    selectedPurchaseId,
    reloadPurchases,
    togglePurchase,
    openPlans,
  } = usePurchaseHistoryViewModel();

  if (!subscriber) {
    return (
      <S.HistoryView>
        <PremiumFeatureNotice
          title={t("purchase_history_locked_title")}
          message={t("purchase_history_locked_message")}
          actionLabel={t("see_essencial_plan")}
          onPress={openPlans}
        />
      </S.HistoryView>
    );
  }

  if (loading && purchases.length === 0) {
    return (
      <S.HistoryView>
        <LoadingSpinner />
      </S.HistoryView>
    );
  }

  return (
    <S.HistoryView>
      {loadFailed ? (
        <>
          <S.PageTitle>{t("purchase_history_screen_title")}</S.PageTitle>
          <ListEmpty
            title={t("purchase_history_error")}
            text={t("purchase_history_error_hint")}
          />
          <S.RetryWrapper>
            <Button btnText={t("try_again")} onPress={reloadPurchases} />
          </S.RetryWrapper>
        </>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={purchases}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={reloadPurchases} />
          }
          ListHeaderComponent={
            <>
              <S.PageTitle>{t("purchase_history_screen_title")}</S.PageTitle>
              <S.ReportIntro>{t("six_month_report_intro")}</S.ReportIntro>
              <SpendingReportSection
                purchases={purchases}
                currency={currency}
                language={i18n.language}
              />
            </>
          }
          ListEmptyComponent={() => (
            <ListEmpty
              title={t("no_purchases_found")}
              text={t("purchase_history_empty_hint")}
            />
          )}
          renderItem={({ item }) => (
            <PurchaseHistorySection
              purchase={item}
              currency={currency}
              language={i18n.language}
              expanded={selectedPurchaseId === item.id}
              onPress={() => togglePurchase(item.id)}
            />
          )}
        />
      )}
    </S.HistoryView>
  );
};
