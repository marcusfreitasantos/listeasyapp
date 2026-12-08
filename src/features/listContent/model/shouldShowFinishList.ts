export const shouldShowFinishList = ({
  hasItems,
  allItemsChecked,
  subscriber,
  purchaseSnapshotId,
}: {
  hasItems: boolean;
  allItemsChecked: boolean;
  subscriber: boolean;
  purchaseSnapshotId?: string | null;
}) => {
  if (!hasItems) return false;
  if (purchaseSnapshotId) return false;
  if (!subscriber && allItemsChecked) return false;
  return true;
};
