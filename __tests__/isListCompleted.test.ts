import { isListCompleted } from "@/src/features/listsManager/model/isListCompleted";

describe("isListCompleted", () => {
  it("is completed only when every item is checked", () => {
    expect(
      isListCompleted([
        { checked: true },
        { checked: true },
      ]),
    ).toBe(true);
    expect(isListCompleted([{ checked: true }, { checked: false }])).toBe(false);
    expect(isListCompleted([])).toBe(false);
    expect(isListCompleted(undefined)).toBe(false);
  });
});
