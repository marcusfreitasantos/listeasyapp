import { ListEntityType, ListItemType } from "@/src/features/listsManager/model/list";
import { calculateCurrentListTotal } from "@/src/utils/calculateCurrentListTotal";
import { formatLocalDate } from "@/src/utils/formatPurchaseDate";
import { canMutateList, PurchaseSnapshot } from "./purchase";

type BuildPurchaseSnapshotInput = {
  id: string;
  list: ListEntityType;
  completedByUserId: string;
  completedOn: Date;
};

export const buildPurchaseSnapshot = ({
  id,
  list,
  completedByUserId,
  completedOn,
}: BuildPurchaseSnapshotInput): PurchaseSnapshot => {
  if (!id.trim()) throw new Error("Missing purchase id");
  if (!list.id) throw new Error("Missing list id");
  if (!canMutateList(list, completedByUserId)) {
    throw new Error("Not allowed to complete this list");
  }

  const items = ((list.items ?? []) as ListItemType[]).map((item) => ({
    ...item,
  }));

  const snapshot: PurchaseSnapshot = {
    id,
    listId: list.id,
    title: list.title,
    items,
    totalPrice: calculateCurrentListTotal(items),
    authorId: list.authorId,
    colaboratorsIds: [...(list.colaboratorsIds ?? [])],
    completedByUserId,
    completedLocalDate: formatLocalDate(completedOn),
  };

  if (typeof list.budget === "number") {
    snapshot.budget = list.budget;
  }

  return snapshot;
};
