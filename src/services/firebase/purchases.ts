import {
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  where,
  type QueryDocumentSnapshot,
} from "@react-native-firebase/firestore";
import {
  canReadPurchase,
  PurchaseSnapshot,
  sortPurchasesNewestFirst,
} from "@/src/features/purchases/model/purchase";

const purchasesCollection = collection(getFirestore(), "Purchases");

const definedFields = (data: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );

const mapPurchaseDocs = (
  docs: QueryDocumentSnapshot[],
): PurchaseSnapshot[] =>
  docs.map((purchaseDoc) => {
    const data = purchaseDoc.data() as PurchaseSnapshot;
    return {
      ...data,
      id: purchaseDoc.id,
    };
  });

export const savePurchaseSnapshot = async (snapshot: PurchaseSnapshot) => {
  if (!snapshot.id.trim()) throw new Error("Missing purchase id");

  const { id, completedAt: _completedAt, ...data } = snapshot;
  await setDoc(doc(purchasesCollection, id), {
    ...definedFields(data),
    completedAt: serverTimestamp(),
  });

  return id;
};

export const getPurchasesForUser = async (userId: string) => {
  if (!userId) return [];

  const [ownedSnapshot, sharedSnapshot] = await Promise.all([
    getDocs(query(purchasesCollection, where("authorId", "==", userId))),
    getDocs(
      query(
        purchasesCollection,
        where("colaboratorsIds", "array-contains", userId),
      ),
    ),
  ]);

  const purchases = new Map<string, PurchaseSnapshot>();

  for (const purchase of [
    ...mapPurchaseDocs(ownedSnapshot.docs),
    ...mapPurchaseDocs(sharedSnapshot.docs),
  ]) {
    if (canReadPurchase(purchase, userId)) {
      purchases.set(purchase.id, purchase);
    }
  }

  return sortPurchasesNewestFirst([...purchases.values()]);
};
