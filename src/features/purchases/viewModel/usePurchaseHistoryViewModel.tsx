import { useContext, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { GlobalSubscriptionContext } from "@/src/context/subscriptionContext";
import { GlobalUserContext } from "@/src/context/userContext";
import { GlobalProductsContext } from "@/src/context/productsContext";
import { getPurchasesForUser } from "@/src/services/firebase/purchases";
import { PurchaseSnapshot } from "@/src/features/purchases/model/purchase";
import { SpendingPeriod } from "@/src/features/purchases/model/aggregateSpending";
import {
  hasActiveSubscription,
  premiumDestination,
} from "@/src/features/subscriptions/model/premiumAccess";
import { useObservabilityViewModel } from "@/src/features/observability/viewModel/useObservabilityViewModel";

export const usePurchaseHistoryViewModel = () => {
  const router = useRouter();
  const { logHandledError } = useObservabilityViewModel();
  const { currentUser } = useContext(GlobalUserContext);
  const { currentSubscription } = useContext(GlobalSubscriptionContext);
  const { currency } = useContext(GlobalProductsContext);
  const [purchases, setPurchases] = useState<PurchaseSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [selectedPurchaseId, setSelectedPurchaseId] = useState<string | null>(
    null,
  );
  const [section, setSection] = useState<"history" | "reports">("history");
  const [period, setPeriod] = useState<SpendingPeriod>("last30");

  const userId = currentUser?.user.uid ?? "";
  const subscriber = hasActiveSubscription(currentSubscription);
  const isAnonymous = Boolean(currentUser?.user.isAnonymous);

  const reloadPurchases = () => setReloadToken((token) => token + 1);

  const openPlans = () => {
    router.push(premiumDestination(isAnonymous));
  };

  useEffect(() => {
    if (!subscriber || !userId) return;

    let active = true;
    setLoading(true);
    setLoadFailed(false);

    getPurchasesForUser(userId)
      .then((rows) => {
        if (active) setPurchases(rows);
      })
      .catch(async (error) => {
        if (!active) return;
        setLoadFailed(true);
        setPurchases([]);
        await logHandledError("fetch_purchases", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [subscriber, userId, reloadToken]);

  const togglePurchase = (purchaseId: string) => {
    setSelectedPurchaseId((current) =>
      current === purchaseId ? null : purchaseId,
    );
  };

  return {
    subscriber,
    purchases,
    loading,
    loadFailed,
    currency: currency ?? "BRL",
    selectedPurchaseId,
    reloadPurchases,
    togglePurchase,
    openPlans,
    section,
    setSection,
    period,
    setPeriod,
  };
};
