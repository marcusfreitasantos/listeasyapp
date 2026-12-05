import { FlatList } from "react-native-gesture-handler";
import { RefreshControl } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/components/button";
import { DynamicTabsMenu } from "@/src/components/dynamicTabsMenu";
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
    section,
    setSection,
    period,
    setPeriod,
  } = usePurchaseHistoryViewModel();

  const sectionOptions = [
    { label: t("purchase_history"), value: "history" },
    { label: t("spending_reports"), value: "reports" },
  ];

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
      <DynamicTabsMenu
        options={sectionOptions}
        selectedOption={section}
        onSelectOption={(value) => setSection(value as "history" | "reports")}
      />
      {loadFailed ? (
        <>
          <ListEmpty
            title={t("purchase_history_error")}
            text={t("purchase_history_error_hint")}
          />
          <S.RetryWrapper>
            <Button btnText={t("try_again")} onPress={reloadPurchases} />
          </S.RetryWrapper>
        </>
      ) : section === "reports" ? (
        <SpendingReportSection
          purchases={purchases}
          period={period}
          currency={currency}
          language={i18n.language}
          onSelectPeriod={setPeriod}
        />
      ) : (
        <FlatList
          data={purchases}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={reloadPurchases} />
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
