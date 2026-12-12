import { useState, useContext, useEffect, useRef } from "react";
import { GlobalListContext } from "@/src/context/listContext";
import { GlobalUserContext } from "@/src/context/userContext";
import { updateListContent } from "@/src/services/firebase/lists";
import { ListEntityType, ListItemType } from "../../listsManager/model/list";
import { calculateCurrentListTotal } from "@/src/utils/calculateCurrentListTotal";
import { useInterstitialAd, TestIds } from "react-native-google-mobile-ads";
import { useIsFocused } from "expo-router/react-navigation";
import { Platform, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { GlobalSubscriptionContext } from "@/src/context/subscriptionContext";
import * as Crypto from "expo-crypto";
import { reaisToCents, centsToReais } from "@/src/utils/convertCurrency";
import { GlobalProductsContext } from "@/src/context/productsContext";
import { useObservabilityViewModel } from "@/src/features/observability/viewModel/useObservabilityViewModel";
import { buildPurchaseSnapshot } from "@/src/features/purchases/model/buildPurchaseSnapshot";
import {
  completionIdAfterAttempt,
  takeCompletionId,
} from "@/src/features/purchases/model/completionAttempt";
import { canMutateList } from "@/src/features/purchases/model/purchase";
import { savePurchaseSnapshot } from "@/src/services/firebase/purchases";
import { hasActiveSubscription } from "@/src/features/subscriptions/model/premiumAccess";
import {
  canEditBudget,
  parseBudgetInput,
} from "@/src/features/listsManager/model/budget";

const readyForAnotherPurchase = (list: ListEntityType): ListEntityType =>
  list.purchaseSnapshotId ? { ...list, purchaseSnapshotId: null } : list;

export const useListContentViewModel = () => {
  const { logAnalyticsEvent, logHandledError } = useObservabilityViewModel();
  const { t } = useTranslation();
  const { currentList, setCurrentList } = useContext(GlobalListContext);
  const { currentUser } = useContext(GlobalUserContext);
  const { currentSubscription } = useContext(GlobalSubscriptionContext);
  const pendingPurchaseId = useRef<string | null>(null);
  const { currency } = useContext(GlobalProductsContext);
  const [currentItems, setCurrentItems] = useState(currentList?.items ?? []);
  const [currentStatus, setCurrentStatus] = useState<string[]>([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentItem, setCurrentItem] = useState<ListItemType | null>(null);
  const [renameModalIsOpen, setRenameModalIsOpen] = useState(false);
  const [showItemsFilter, setShowItemsFilter] = useState(false);
  const admobPubId =
    Platform.OS === "android"
      ? "ca-app-pub-8430347978354434/6035864738"
      : "ca-app-pub-8430347978354434/6152293969";
  const { isLoaded, isClosed, load, show } = useInterstitialAd(
    __DEV__ ? TestIds.INTERSTITIAL : admobPubId,
  );

  const [isSubscriber, setIsSubscriber] = useState(false);

  const isFocused = useIsFocused();

  const resetStates = () => {
    setModalIsOpen(false);
    setLoading(false);
    setCurrentItem(null);
    setRenameModalIsOpen(false);
  };

  const updateListItems = async (listItems: ListItemType) => {
    try {
      setLoading(true);
      if (!currentList) throw new Error(t("invalid_list"));

      const updatedItems = [...currentList.items, listItems];

      const updatedList = readyForAnotherPurchase({
        ...currentList,
        totalPrice: calculateCurrentListTotal(updatedItems),
        items: updatedItems,
      });

      await updateListContent(updatedList);
      setCurrentList(updatedList);
      await logAnalyticsEvent("item_added", {
        item_count_after: updatedItems.length,
        has_price: listItems.price > 0,
      });
    } catch (e) {
      await logHandledError("add_item", e);
    } finally {
      resetStates();
    }
  };

  const updateListName = async (listName: string) => {
    try {
      setLoading(true);
      if (!currentList) throw new Error(t("invalid_list"));

      const updatedList = {
        ...currentList,
        title: listName,
      };

      await updateListContent(updatedList);
      setCurrentList(updatedList);
      await logAnalyticsEvent("list_renamed");
    } catch (e) {
      await logHandledError("rename_list", e);
    } finally {
      resetStates();
    }
  };

  const updateSingleItem = async (updatedItem: ListItemType) => {
    if (modalIsOpen) setLoading(true);

    try {
      if (!currentList) throw new Error(t("invalid_list"));

      const updatedItems = currentList.items.map((item) =>
        item.id === updatedItem.id ? updatedItem : item,
      );

      const updatedList = readyForAnotherPurchase({
        ...currentList,
        totalPrice: calculateCurrentListTotal(updatedItems),
        items: updatedItems,
      });

      await updateListContent(updatedList);
      setCurrentList(updatedList);
      await logAnalyticsEvent("item_updated", {
        item_count: updatedItems.length,
      });
    } catch (e) {
      await logHandledError("update_item", e);
    } finally {
      resetStates();
    }
  };

  const removeItemFromList = async (itemToRemoveId: string) => {
    try {
      setLoading(true);
      if (!currentList) throw new Error(t("invalid_list"));

      const itemsUpdated = currentList?.items.filter(
        (item) => item.id !== itemToRemoveId,
      );

      const updatedList = readyForAnotherPurchase({
        ...currentList,
        totalPrice: calculateCurrentListTotal(itemsUpdated),
        items: itemsUpdated,
      });

      await updateListContent(updatedList);
      setCurrentList(updatedList);
      await logAnalyticsEvent("item_removed", {
        item_count_after: itemsUpdated.length,
      });
    } catch (e) {
      await logHandledError("remove_item", e);
    } finally {
      resetStates();
    }
  };

  const handleAddNewItem = () => {
    const showAd =
      currentList &&
      currentList.items.length &&
      currentList.items.length % 10 === 0;
    if (!isSubscriber && isLoaded && showAd) {
      show();
    } else {
      setModalIsOpen(!modalIsOpen);
    }
  };

  const filterItemsByStatus = () => {
    const items = currentList?.items ?? [];

    if (currentStatus.length === 0 || currentStatus.length === 2) {
      setCurrentItems(items);
      return;
    }

    const showChecked = currentStatus.includes("checked");

    setCurrentItems(
      items.filter((item: ListItemType) => item.checked === showChecked),
    );
  };

  const handleAddListItemSubmit = (formData: ListItemType) => {
    const formatedData = {
      id: Crypto.randomUUID(),
      name: formData.name,
      price: reaisToCents(Number(formData.price)),
      quantity: Number(formData.quantity),
      details: formData.details,
      checked: currentItem?.checked ?? false,
    };

    if (currentItem && typeof currentItem.id === "string") {
      updateSingleItem({ ...formatedData, id: currentItem.id });
    } else {
      updateListItems(formatedData);
    }
  };

  const handleRemoveItemFromList = (itemName: string, itemId: string) => {
    Alert.alert(
      t("warning"),
      t("item_will_be_removed", { item_name: itemName }),
      [
        {
          text: t("cancel"),
        },
        {
          text: t("confirm"),
          onPress: () => removeItemFromList(itemId),
        },
      ],
    );
  };

  const handleEditItem = (listItem: ListItemType) => {
    setCurrentItem({ ...listItem });
    setModalIsOpen(true);
  };

  const subscriber = hasActiveSubscription(currentSubscription);

  const handleFinishList = async () => {
    if (!currentList?.id || !currentUser?.user.uid) {
      Alert.alert(t("something_wrong"), t("invalid_list"));
      return;
    }

    if (!canMutateList(currentList, currentUser.user.uid)) {
      Alert.alert(t("something_wrong"), t("purchase_completion_forbidden"));
      return;
    }

    const checkedItems = currentList.items.map((item) => ({
      ...item,
      checked: true,
    }));
    const updatedList = {
      ...currentList,
      items: checkedItems,
      totalPrice: calculateCurrentListTotal(checkedItems),
    };

    try {
      setLoading(true);
      await updateListContent(updatedList);
      setCurrentList(updatedList);
      await logAnalyticsEvent("list_finished", {
        item_count: checkedItems.length,
      });

      if (subscriber) {
        const purchaseId = takeCompletionId(pendingPurchaseId.current, () =>
          Crypto.randomUUID(),
        );
        pendingPurchaseId.current = purchaseId;

        try {
          await savePurchaseSnapshot(
            buildPurchaseSnapshot({
              id: purchaseId,
              list: updatedList,
              completedByUserId: currentUser.user.uid,
              completedOn: new Date(),
            }),
          );
          const recordedList = {
            ...updatedList,
            purchaseSnapshotId: purchaseId,
          };
          await updateListContent(recordedList);
          setCurrentList(recordedList);
          pendingPurchaseId.current = completionIdAfterAttempt(true, purchaseId);
        } catch (error) {
          pendingPurchaseId.current = completionIdAfterAttempt(
            false,
            purchaseId,
          );
          await logHandledError("complete_purchase", error);
          Alert.alert(t("something_wrong"), t("purchase_completion_failed"));
        }
      }
    } catch (error) {
      await logHandledError("finish_list", error);
      Alert.alert(t("something_wrong"), t("purchase_completion_failed"));
    } finally {
      setLoading(false);
    }
  };

  const clearListItems = async () => {
    if (!currentList?.id || !currentUser?.user.uid) return;
    if (!canMutateList(currentList, currentUser.user.uid)) {
      Alert.alert(t("something_wrong"), t("purchase_completion_forbidden"));
      return;
    }

    try {
      setLoading(true);
      const updatedList = readyForAnotherPurchase({
        ...currentList,
        items: [],
        totalPrice: 0,
      });
      await updateListContent(updatedList);
      setCurrentList(updatedList);
      await logAnalyticsEvent("list_cleared");
    } catch (error) {
      await logHandledError("clear_list", error);
      Alert.alert(t("something_wrong"), t("invalid_list"));
    } finally {
      setLoading(false);
    }
  };

  const handleClearList = () => {
    Alert.alert(t("warning"), t("clear_list_warning"), [
      { text: t("cancel") },
      { text: t("confirm"), onPress: () => void clearListItems() },
    ]);
  };

  const handleSaveBudget = async (raw: string) => {
    if (!currentList?.id || !currentUser?.user.uid) {
      Alert.alert(t("something_wrong"), t("invalid_list"));
      return false;
    }

    if (!canEditBudget(currentList, currentUser.user.uid)) {
      Alert.alert(t("something_wrong"), t("budget_edit_forbidden"));
      return false;
    }

    const parsed = parseBudgetInput(raw);
    if (!parsed.ok) {
      const message =
        parsed.reason === "empty"
          ? t("budget_error_empty")
          : parsed.reason === "negative"
            ? t("budget_error_negative")
            : parsed.reason === "too_large"
              ? t("budget_error_too_large")
              : t("budget_error_invalid");
      Alert.alert(t("warning"), message);
      return false;
    }

    try {
      setLoading(true);
      const updatedList = { ...currentList, budget: parsed.cents };
      await updateListContent(updatedList);
      setCurrentList(updatedList);
      await logAnalyticsEvent("budget_saved");
      return true;
    } catch (error) {
      await logHandledError("save_budget", error);
      Alert.alert(t("something_wrong"), t("budget_save_failed"));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const removeBudget = async () => {
    if (!currentList?.id || !currentUser?.user.uid) return;
    if (!canEditBudget(currentList, currentUser.user.uid)) {
      Alert.alert(t("something_wrong"), t("budget_edit_forbidden"));
      return;
    }

    try {
      setLoading(true);
      await updateListContent({ ...currentList, budget: null });
      const { budget: _budget, ...listWithoutBudget } = currentList;
      setCurrentList(listWithoutBudget);
      await logAnalyticsEvent("budget_removed");
    } catch (error) {
      await logHandledError("remove_budget", error);
      Alert.alert(t("something_wrong"), t("budget_save_failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBudget = () => {
    Alert.alert(t("warning"), t("budget_will_be_removed"), [
      { text: t("cancel") },
      { text: t("confirm"), onPress: () => void removeBudget() },
    ]);
  };

  const handleCheckItem = (isChecked: boolean, listItem: ListItemType) => {
    setCurrentItem({ ...listItem, checked: isChecked });
    void logAnalyticsEvent("item_checked", { checked: isChecked });
    updateSingleItem({ ...listItem, checked: isChecked });
  };

  useEffect(() => {
    if (!modalIsOpen) resetStates();
  }, [modalIsOpen]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (isClosed) {
      setModalIsOpen(true);
    }
  }, [isClosed]);

  useEffect(() => {
    resetStates();
    setIsSubscriber(currentSubscription?.status === "active");
  }, [isFocused]);

  useEffect(() => {
    if (currentList) {
      filterItemsByStatus();
    }
  }, [currentList?.items, currentStatus]);

  return {
    updateListItems,
    currentList,
    modalIsOpen,
    searchTerm,
    setModalIsOpen,
    setSearchTerm,
    loading,
    removeItemFromList,
    currentItem,
    setCurrentItem,
    updateSingleItem,
    renameModalIsOpen,
    setRenameModalIsOpen,
    updateListName,
    handleAddNewItem,
    currentItems,
    showItemsFilter,
    setShowItemsFilter,
    setCurrentStatus,
    handleAddListItemSubmit,
    currency,
    handleRemoveItemFromList,
    handleEditItem,
    handleCheckItem,
    handleFinishList,
    subscriber,
    handleClearList,
    handleSaveBudget,
    handleRemoveBudget,
    canEditCurrentBudget: currentList
      ? canEditBudget(currentList, currentUser?.user.uid ?? "")
      : false,
  };
};
