import { ListItemType } from "@/src/features/listsManager/model/list";

export type PurchaseItem = ListItemType;

export type PurchaseSnapshot = {
  id: string;
  listId: string;
  title: string;
  items?: PurchaseItem[];
  totalPrice?: number;
  budget?: number;
  authorId: string;
  colaboratorsIds?: string[];
  completedByUserId: string;
  completedLocalDate: string;
  completedAt?: unknown;
};

export type ListAccess = {
  authorId: string;
  colaboratorsIds?: string[];
};

export const canMutateList = (list: ListAccess, userId: string) => {
  if (!userId) return false;
  if (list.authorId === userId) return true;
  return list.colaboratorsIds?.includes(userId) ?? false;
};

export const canReadPurchase = (purchase: ListAccess, userId: string) =>
  canMutateList(purchase, userId);

export const isCompletedPurchase = (
  value: object,
): value is PurchaseSnapshot => {
  if (!("completedLocalDate" in value) || !("completedByUserId" in value)) {
    return false;
  }

  const purchase = value as Partial<PurchaseSnapshot>;
  return (
    typeof purchase.id === "string" &&
    typeof purchase.listId === "string" &&
    typeof purchase.completedLocalDate === "string" &&
    typeof purchase.completedByUserId === "string"
  );
};

export const hasUsableTotal = (
  purchase: PurchaseSnapshot,
): purchase is PurchaseSnapshot & { totalPrice: number } =>
  typeof purchase.totalPrice === "number" && Number.isFinite(purchase.totalPrice);

export const sortPurchasesNewestFirst = (purchases: PurchaseSnapshot[]) =>
  [...purchases].sort((left, right) => {
    const byDate = right.completedLocalDate.localeCompare(left.completedLocalDate);
    if (byDate !== 0) return byDate;
    return right.id.localeCompare(left.id);
  });
