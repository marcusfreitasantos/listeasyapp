import { FlatList } from "react-native-gesture-handler";
import { RefreshControl } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/components/button";
import { DynamicTabsMenu } from "@/src/components/dynamicTabsMenu";
import { ListEmpty } from "@/src/components/listEmpty";
import { LoadingSpinner } from "@/src/components/loadingSpinner";
import { PremiumFeatureNotice } from "@/src/features/subscriptions/components/premiumFeatureNotice";
import {
  aggregateSpending,
  comparePeriodTotals,
  getPeriodRange,
  previousEquivalentRange,
  SpendingPeriod,
} from "@/src/features/purchases/model/aggregateSpending";
import { parseLocalDate } from "@/src/features/purchases/model/completedLocalDate";
import {
  hasUsableTotal,
  PurchaseSnapshot,
} from "@/src/features/purchases/model/purchase";
import { formatPriceWithCurrency } from "@/src/utils/formatPriceWithCurrency";
import { usePurchaseHistoryViewModel } from "../viewModel/usePurchaseHistoryViewModel";
import * as S from "./styles";

const formatPurchaseDate = (value: string, language: string) =>
  parseLocalDate(value).toLocaleDateString(language, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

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

  const sectionOptions = [
    { label: t("purchase_history"), value: "history" },
    { label: t("spending_reports"), value: "reports" },
  ];

  return (
    <S.HistoryView>
      <S.TabsSpacing>
        <DynamicTabsMenu
          options={sectionOptions}
          selectedOption={section}
          onSelectOption={(value) =>
            setSection(value as "history" | "reports")
          }
        />
      </S.TabsSpacing>
      {loadFailed ? (
        <>
          <ListEmpty
            title={t("purchase_history_error")}
            text={t("purchase_history_error_hint")}
          />
          <S.RetryWrapper>
            <Button
              btnText={t("try_again")}
              onPress={reloadPurchases}
            />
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
            <PurchaseRow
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

type PurchaseRowProps = {
  purchase: PurchaseSnapshot;
  currency: string;
  language: string;
  expanded: boolean;
  onPress: () => void;
};

const PurchaseRow = ({
  purchase,
  currency,
  language,
  expanded,
  onPress,
}: PurchaseRowProps) => {
  const { t } = useTranslation();
  const itemCount = purchase.items?.length;
  const usableTotal = hasUsableTotal(purchase);

  return (
    <S.PurchaseCard onPress={onPress}>
      <S.PurchaseTitle>{purchase.title || t("untitled_list")}</S.PurchaseTitle>
      <S.PurchaseMeta>
        {formatPurchaseDate(purchase.completedLocalDate, language)}
      </S.PurchaseMeta>
      <S.PurchaseMeta>
        {usableTotal
          ? formatPriceWithCurrency(purchase.totalPrice, currency)
          : t("purchase_total_unavailable")}
        {typeof itemCount === "number"
          ? ` · ${itemCount} ${itemCount === 1 ? t("item") : t("item_plural")}`
          : ""}
      </S.PurchaseMeta>
      {expanded && (
        <S.PurchaseDetail>
          {purchase.items ? (
            purchase.items.map((item) => (
              <S.ItemRow key={item.id}>
                {item.quantity}× {item.name}
                {item.price > 0
                  ? ` · ${formatPriceWithCurrency(item.price * item.quantity, currency)}`
                  : ` · ${t("price_not_informed")}`}
              </S.ItemRow>
            ))
          ) : (
            <S.LimitationText>{t("purchase_items_unavailable")}</S.LimitationText>
          )}
          {!usableTotal && (
            <S.LimitationText>{t("purchase_total_unavailable")}</S.LimitationText>
          )}
        </S.PurchaseDetail>
      )}
    </S.PurchaseCard>
  );
};

const periodOptions = [
  { labelKey: "period_last_7", value: "last7" },
  { labelKey: "period_last_30", value: "last30" },
  { labelKey: "period_this_month", value: "thisMonth" },
  { labelKey: "period_previous_month", value: "previousMonth" },
] as const;

type SpendingReportSectionProps = {
  purchases: PurchaseSnapshot[];
  period: SpendingPeriod;
  currency: string;
  language: string;
  onSelectPeriod: (period: SpendingPeriod) => void;
};

const SpendingReportSection = ({
  purchases,
  period,
  currency,
  language,
  onSelectPeriod,
}: SpendingReportSectionProps) => {
  const { t } = useTranslation();
  const range = getPeriodRange(period, new Date());
  const previousRange = previousEquivalentRange(range);
  const current = aggregateSpending(purchases, range);
  const previous = aggregateSpending(purchases, previousRange);
  const comparison = comparePeriodTotals(current.total, previous.total);
  const money = (amount: number) => formatPriceWithCurrency(amount, currency);

  return (
    <>
      <DynamicTabsMenu
        options={periodOptions.map((option) => ({
          label: t(option.labelKey),
          value: option.value,
        }))}
        selectedOption={period}
        onSelectOption={(value) => onSelectPeriod(value as SpendingPeriod)}
      />
      <S.ReportBlock>
        <S.ReportTotal>
          {t("spent_in_period", { amount: money(current.total) })}
        </S.ReportTotal>
        <S.PurchaseMeta>
          {t("previous_period_total", { amount: money(previous.total) })}
        </S.PurchaseMeta>
        <S.PurchaseMeta>
          {t("spending_difference", { amount: money(comparison.difference) })}
        </S.PurchaseMeta>
        {comparison.percentChange === null ? (
          <S.LimitationText>{t("no_previous_spending")}</S.LimitationText>
        ) : (
          <S.PurchaseMeta>
            {t("spending_percent_change", {
              percent: comparison.percentChange,
            })}
          </S.PurchaseMeta>
        )}
        {current.incompleteCount > 0 && (
          <S.LimitationText>
            {t("incomplete_purchases_note", { count: current.incompleteCount })}
          </S.LimitationText>
        )}
        {current.included === 0 ? (
          <ListEmpty title={t("no_spending_in_period")} />
        ) : (
          <>
            <S.PurchaseTitle>{t("spending_evolution")}</S.PurchaseTitle>
            {current.days.map((day) => (
              <S.ItemRow key={day.date}>
                {formatPurchaseDate(day.date, language)} · {money(day.total)}
              </S.ItemRow>
            ))}
          </>
        )}
      </S.ReportBlock>
    </>
  );
};
