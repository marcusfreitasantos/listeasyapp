export const sumItemQuantities = (
  items: { quantity?: number }[] | undefined,
) =>
  items?.reduce((sum, item) => {
    if (typeof item.quantity !== "number" || !Number.isFinite(item.quantity)) {
      return sum;
    }
    return sum + item.quantity;
  }, 0) ?? 0;
