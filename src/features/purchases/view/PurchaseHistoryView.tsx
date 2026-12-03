import { FlatList } from "react-native-gesture-handler";
import { RefreshControl } from "react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/components/button";
import { ListEmpty } from "@/src/components/listEmpty";
import { LoadingSpinner } from "@/src/components/loadingSpinner";
import { PremiumFeatureNotice } from "@/src/features/subscriptions/components/premiumFeatureNotice";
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
