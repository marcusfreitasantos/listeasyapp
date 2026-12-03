export const isListCompleted = (items: { checked?: boolean }[] | undefined) => {
  if (!items?.length) return false;
  return items.every((item) => item.checked === true);
};
