import { useTranslation } from "react-i18next";
import {
  hasUsableTotal,
  PurchaseSnapshot,
} from "@/src/features/purchases/model/purchase";
import { formatPriceWithCurrency } from "@/src/utils/formatPriceWithCurrency";
import { formatPurchaseDate } from "@/src/utils/formatPurchaseDate";
import { sumItemQuantities } from "@/src/features/listsManager/model/sumItemQuantities";
import * as S from "./styles";

type PurchaseRowProps = {
  purchase: PurchaseSnapshot;
  currency: string;
  language: string;
  expanded: boolean;
  onPress: () => void;
};

export const PurchaseHistorySection = ({
  purchase,
  currency,
  language,
  expanded,
  onPress,
}: PurchaseRowProps) => {
  const { t } = useTranslation();
  const itemCount = purchase.items
    ? sumItemQuantities(purchase.items)
    : undefined;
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
            <S.LimitationText>
              {t("purchase_items_unavailable")}
            </S.LimitationText>
          )}
          {!usableTotal && (
            <S.LimitationText>
              {t("purchase_total_unavailable")}
            </S.LimitationText>
          )}
        </S.PurchaseDetail>
      )}
    </S.PurchaseCard>
  );
};
