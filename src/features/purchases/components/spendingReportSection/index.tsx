import { useTranslation } from "react-i18next";
import {
  aggregateSpending,
  comparePeriodTotals,
  getPeriodRange,
  previousEquivalentRange,
  SpendingPeriod,
} from "@/src/features/purchases/model/aggregateSpending";
import { PurchaseSnapshot } from "@/src/features/purchases/model/purchase";
import { formatPurchaseDate } from "@/src/utils/formatPurchaseDate";
import { DynamicTabsMenu } from "@/src/components/dynamicTabsMenu";
import { ListEmpty } from "@/src/components/listEmpty";
import { formatPriceWithCurrency } from "@/src/utils/formatPriceWithCurrency";
import * as S from "./styles";

type SpendingReportSectionProps = {
  purchases: PurchaseSnapshot[];
  period: SpendingPeriod;
  currency: string;
  language: string;
  onSelectPeriod: (period: SpendingPeriod) => void;
};

export const SpendingReportSection = ({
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

  const periodOptions = [
    { labelKey: "period_last_7", value: "last7" },
    { labelKey: "period_last_30", value: "last30" },
    { labelKey: "period_this_month", value: "thisMonth" },
    { labelKey: "period_previous_month", value: "previousMonth" },
  ] as const;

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
