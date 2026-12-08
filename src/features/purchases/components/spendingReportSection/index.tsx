import { useTranslation } from "react-i18next";
import { aggregateSixMonthSpending } from "@/src/features/purchases/model/aggregateSpending";
import { PurchaseSnapshot } from "@/src/features/purchases/model/purchase";
import { formatPriceWithCurrency } from "@/src/utils/formatPriceWithCurrency";
import { SpendingBarChart } from "./spendingBarChart";
import * as S from "./styles";

type SpendingReportSectionProps = {
  purchases: PurchaseSnapshot[];
  currency: string;
  language: string;
};

export const SpendingReportSection = ({
  purchases,
  currency,
  language,
}: SpendingReportSectionProps) => {
  const { t } = useTranslation();
  const report = aggregateSixMonthSpending(purchases, new Date());
  const money = (amount: number) => formatPriceWithCurrency(amount, currency);

  return (
    <S.ReportHeader>
      <SpendingBarChart months={report.months} language={language} />
      <S.CardsRow>
        <S.SummaryCard>
          <S.CardLabel>{t("spent_last_six_months")}</S.CardLabel>
          <S.CardValue>{money(report.total)}</S.CardValue>
        </S.SummaryCard>
        <S.SummaryCard>
          <S.CardLabel>{t("items_last_six_months")}</S.CardLabel>
          <S.CardValue>{report.itemCount}</S.CardValue>
        </S.SummaryCard>
      </S.CardsRow>
      <S.AverageCard>
        <S.CardLabel>{t("average_last_six_months")}</S.CardLabel>
        <S.CardValue>{money(report.average)}</S.CardValue>
        {report.trend === "up" && (
          <S.TrendText>{t("spending_trend_up")}</S.TrendText>
        )}
        {report.trend === "down" && (
          <S.TrendText>{t("spending_trend_down")}</S.TrendText>
        )}
      </S.AverageCard>
      {report.incompleteCount > 0 && (
        <S.LimitationText>
          {t("incomplete_purchases_note", { count: report.incompleteCount })}
        </S.LimitationText>
      )}
    </S.ReportHeader>
  );
};
