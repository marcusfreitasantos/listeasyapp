import { sumItemQuantities } from "@/src/features/listsManager/model/sumItemQuantities";

describe("sumItemQuantities", () => {
  it("sums quantities instead of counting lines", () => {
    expect(
      sumItemQuantities([
        { quantity: 2 },
        { quantity: 3 },
        { quantity: 1 },
      ]),
    ).toBe(6);
  });

  it("ignores a missing list and quantities that are not numbers", () => {
    expect(sumItemQuantities(undefined)).toBe(0);
    expect(sumItemQuantities([{ quantity: Number.NaN }, {}])).toBe(0);
  });
});