import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/components/button";
import { InputField } from "@/src/components/inputField";
import { PremiumFeatureNotice } from "@/src/features/subscriptions/components/premiumFeatureNotice";
import { calculateBudgetProgress } from "@/src/features/listsManager/model/budget";
import { centsToReais } from "@/src/utils/convertCurrency";
import { formatPriceWithCurrency } from "@/src/utils/formatPriceWithCurrency";
import * as S from "./styles";

type ListBudgetProps = {
  subscriber: boolean;
  totalPrice: number;
  budget?: number | null;
  currency: string;
  canEdit: boolean;
  hasItemsWithoutPrice: boolean;
  onSave: (raw: string) => Promise<boolean>;
  onRemove: () => void;
  onOpenPlans: () => void;
};

export const ListBudget = ({
  subscriber,
  totalPrice,
  budget,
  currency,
  canEdit,
  hasItemsWithoutPrice,
  onSave,
  onRemove,
  onOpenPlans,
}: ListBudgetProps) => {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(
    typeof budget === "number" ? centsToReais(budget).toFixed(2) : "",
  );
  const progress = calculateBudgetProgress(totalPrice, budget);
  const money = (amount: number) => formatPriceWithCurrency(amount, currency);

  if (!subscriber) {
    return (
      <PremiumFeatureNotice
        title={t("budget_locked_title")}
        message={t("budget_locked_message")}
        actionLabel={t("see_essencial_plan")}
        onPress={onOpenPlans}
      />
    );
  }

  const startEditing = () => {
    setValue(typeof budget === "number" ? centsToReais(budget).toFixed(2) : "");
    setEditing(true);
  };

  return (
    <S.BudgetCard>
      {progress.status === "unset" ? (
        <S.BudgetText>{t("budget_not_defined")}</S.BudgetText>
      ) : (
        <>
          <S.BudgetEmphasis>
            {t("budget_limit", { amount: money(budget ?? 0) })}
          </S.BudgetEmphasis>
          <S.BudgetText>
            {t("budget_spent", { amount: money(totalPrice) })}
          </S.BudgetText>
          <S.BudgetText>
            {t("budget_remaining", { amount: money(progress.remaining) })}
          </S.BudgetText>
          {progress.percent !== null && (
            <>
              <S.BudgetText>
                {t("budget_percent", { percent: progress.percent })}
              </S.BudgetText>
              <S.BudgetTrack>
                <S.BudgetFill width={Math.min(progress.percent, 100)} />
              </S.BudgetTrack>
            </>
          )}
          {progress.status === "reached" && (
            <S.BudgetEmphasis>{t("budget_reached")}</S.BudgetEmphasis>
          )}
          {progress.status === "over" && (
            <S.BudgetEmphasis>{t("budget_exceeded")}</S.BudgetEmphasis>
          )}
        </>
      )}

      {hasItemsWithoutPrice && progress.status !== "unset" && (
        <S.BudgetText>{t("budget_items_without_price")}</S.BudgetText>
      )}

      {canEdit && editing && (
        <>
          <InputField
            iconName="dollar-sign"
            keyboardType="decimal-pad"
            value={value}
            onChangeText={setValue}
            placeholder={t("budget_placeholder")}
            marginBottom={false}
          />
          <S.BudgetActions>
            <Button
              btnText={t("save")}
              onPress={() => {
                void onSave(value).then((saved) => {
                  if (saved) setEditing(false);
                });
              }}
            />
            <Button
              btnText={t("cancel")}
              btnStyle="outline"
              onPress={() => setEditing(false)}
            />
          </S.BudgetActions>
        </>
      )}

      {canEdit && !editing && (
        <S.BudgetActions>
          <Button
            btnText={progress.status === "unset" ? t("set_budget") : t("edit")}
            onPress={startEditing}
          />
          {progress.status !== "unset" && (
            <Button
              btnText={t("remove")}
              btnStyle="outline"
              onPress={onRemove}
            />
          )}
        </S.BudgetActions>
      )}
    </S.BudgetCard>
  );
};
