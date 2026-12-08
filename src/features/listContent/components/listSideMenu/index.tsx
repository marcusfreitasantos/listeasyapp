import { useState } from "react";
import { useTranslation } from "react-i18next";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "styled-components/native";
import { Button } from "@/src/components/button";
import { InputField } from "@/src/components/inputField";
import { centsToReais } from "@/src/utils/convertCurrency";
import { formatPriceWithCurrency } from "@/src/utils/formatPriceWithCurrency";
import * as S from "./styles";

type ListActionsMenuProps = {
  budget?: number | null;
  currency: string;
  onRename: () => void;
  onClear: () => void;
  onSaveBudget: (raw: string) => Promise<boolean>;
  onRemoveBudget: () => void;
};

export const ListActionsMenu = ({
  budget,
  currency,
  onRename,
  onClear,
  onSaveBudget,
  onRemoveBudget,
}: ListActionsMenuProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const iconSize = Number(theme.defaultSizes.medium.replace("px", ""));
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetValue, setBudgetValue] = useState("");
  const hasBudget = typeof budget === "number";

  const startBudgetEdit = () => {
    setBudgetValue(hasBudget ? centsToReais(budget).toFixed(2) : "");
    setEditingBudget(true);
  };

  return (
    <S.Menu>
      <S.MenuAction onPress={onRename}>
        <S.MenuActionText>{t("rename_list")}</S.MenuActionText>
      </S.MenuAction>

      <S.MenuAction onPress={onClear}>
        <S.MenuActionText>{t("clear_list")}</S.MenuActionText>
      </S.MenuAction>

      {hasBudget && !editingBudget ? (
        <S.BudgetRow>
          <S.BudgetLabel>
            {t("budget_limit", {
              amount: formatPriceWithCurrency(budget, currency),
            })}
          </S.BudgetLabel>
          <S.BudgetIcons>
            <Feather
              name="edit-2"
              size={iconSize}
              color={theme.primaryColor}
              onPress={startBudgetEdit}
            />
            <Feather
              name="trash-2"
              size={iconSize}
              color={theme.primaryColor}
              onPress={onRemoveBudget}
            />
          </S.BudgetIcons>
        </S.BudgetRow>
      ) : editingBudget ? (
        <>
          <InputField
            iconName="dollar-sign"
            keyboardType="decimal-pad"
            value={budgetValue}
            onChangeText={setBudgetValue}
            placeholder={t("budget_placeholder")}
            marginBottom={false}
          />
          <S.BudgetActions>
            <S.BudgetActionSlot>
              <Button
                btnText={t("save")}
                style={{ width: "100%" }}
                onPress={() => {
                  void onSaveBudget(budgetValue).then((saved) => {
                    if (saved) setEditingBudget(false);
                  });
                }}
              />
            </S.BudgetActionSlot>
            <S.BudgetActionSlot>
              <Button
                btnText={t("cancel")}
                btnStyle="outline"
                style={{ width: "100%" }}
                onPress={() => setEditingBudget(false)}
              />
            </S.BudgetActionSlot>
          </S.BudgetActions>
        </>
      ) : (
        <S.MenuAction onPress={startBudgetEdit}>
          <S.MenuActionText>{t("set_budget")}</S.MenuActionText>
        </S.MenuAction>
      )}
    </S.Menu>
  );
};
