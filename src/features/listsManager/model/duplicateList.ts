import { ListEntityType } from "./list";

export const buildDuplicatedList = (listData: ListEntityType): ListEntityType => {
  const {
    id: _originalId,
    purchaseSnapshotId: _purchaseSnapshotId,
    ...listWithoutId
  } = listData;
  const duplicatedListTitle = listData.title.includes("_")
    ? listData.title.split("_")
    : [listData.title, "1"];
  const duplicatedList: ListEntityType = {
    ...listWithoutId,
    title: `${duplicatedListTitle[0]}_${parseInt(duplicatedListTitle[1], 10) + 1}`,
  };

  if (duplicatedList.budget == null) {
    delete duplicatedList.budget;
  }

  return duplicatedList;
};
