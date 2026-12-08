jest.mock("@react-native-firebase/firestore", () => ({
  __esModule: true,
  getFirestore: jest.fn(() => ({})),
  collection: jest.fn(() => "Purchases"),
  doc: jest.fn((_collection: string, id: string) => ({ id })),
  query: jest.fn((_collection: string, ...filters: unknown[]) => filters),
  where: jest.fn((field: string, op: string, value: string) => ({
    field,
    op,
    value,
  })),
  setDoc: jest.fn(),
  getDocs: jest.fn(),
  serverTimestamp: jest.fn(() => "SERVER_TS"),
}));

import { getDocs, setDoc } from "@react-native-firebase/firestore";
import { savePurchaseSnapshot, getPurchasesForUser } from "@/src/services/firebase/purchases";
import { PurchaseSnapshot } from "@/src/features/purchases/model/purchase";

const mockSetDoc = setDoc as jest.Mock;
const mockGetDocs = getDocs as jest.Mock;

const snapshot = (): PurchaseSnapshot => ({
  id: "purchase-1",
  listId: "list-1",
  title: "Mercado",
  items: [],
  totalPrice: 1000,
  authorId: "author-1",
  colaboratorsIds: ["collab-1"],
  completedByUserId: "author-1",
  completedLocalDate: "2026-12-03",
});

const doc = (purchase: PurchaseSnapshot) => ({
  id: purchase.id,
  data: () => {
    const { id: _id, ...data } = purchase;
    return data;
  },
});

describe("purchase persistence", () => {
  beforeEach(() => {
    mockSetDoc.mockReset();
    mockGetDocs.mockReset();
  });

  it("writes the snapshot with the same id on retry", async () => {
    const purchase = snapshot();

    await savePurchaseSnapshot(purchase);
    await savePurchaseSnapshot(purchase);

    expect(mockSetDoc).toHaveBeenCalledTimes(2);
    expect(mockSetDoc).toHaveBeenNthCalledWith(
      1,
      { id: "purchase-1" },
      expect.objectContaining({
        listId: "list-1",
        totalPrice: 1000,
        completedAt: "SERVER_TS",
      }),
    );
    expect(mockSetDoc).toHaveBeenNthCalledWith(
      2,
      { id: "purchase-1" },
      expect.objectContaining({ listId: "list-1" }),
    );
  });

  it("returns one purchase when the owner and a collaborator query overlap", async () => {
    const purchase = snapshot();
    mockGetDocs
      .mockResolvedValueOnce({ docs: [doc(purchase)] })
      .mockResolvedValueOnce({ docs: [doc(purchase)] });

    const purchases = await getPurchasesForUser("author-1");

    expect(purchases).toHaveLength(1);
    expect(purchases[0].id).toBe("purchase-1");
  });

  it("does not return a purchase to a user outside the snapshot", async () => {
    const purchase = snapshot();
    mockGetDocs
      .mockResolvedValueOnce({ docs: [doc(purchase)] })
      .mockResolvedValueOnce({ docs: [] });

    const purchases = await getPurchasesForUser("stranger");

    expect(purchases).toEqual([]);
  });

  it("returns purchases visible to a collaborator, newest first", async () => {
    const older = { ...snapshot(), id: "purchase-old", completedLocalDate: "2026-11-01" };
    const newer = {
      ...snapshot(),
      id: "purchase-new",
      completedLocalDate: "2026-12-03",
    };
    mockGetDocs
      .mockResolvedValueOnce({ docs: [] })
      .mockResolvedValueOnce({ docs: [doc(older), doc(newer)] });

    const purchases = await getPurchasesForUser("collab-1");

    expect(purchases.map((purchase) => purchase.id)).toEqual([
      "purchase-new",
      "purchase-old",
    ]);
  });
});
