import axios from "axios";
import Constants from "expo-constants";

const listEasyApiKey = Constants.expoConfig?.extra?.listEasyApiKey ?? null;

const validatePurchaseUrlGooglePlay =
  "https://validatepurchasetokenfromgoogleplay-ttyxjwblsa-uc.a.run.app";

export const validatePurchaseTokenFromGooglePlay = async (
  purchaseToken: string,
) => {
  try {
    const validPurchase = await axios.post(
      validatePurchaseUrlGooglePlay,
      {
        purchaseToken,
      },
      {
        headers: {
          "x-api-key": listEasyApiKey,
        },
      },
    );

    return validPurchase.data;
  } catch {
    throw new Error("unknown_error");
  }
};

const validatePurchaseUrlAppStore =
  "https://validatePurchaseFromAppStore-ttyxjwblsa-uc.a.run.app";

export type AppStoreDecodedTransaction = {
  bundleId?: string;
  productId?: string;
  transactionId?: string;
  originalTransactionId?: string;
  appAccountToken?: string;
  environment?: string;
};

export type AppStoreValidationResult = {
  isValid: boolean;
  validationSource?: string;
  transactionId?: string;
  decodedTransaction?: AppStoreDecodedTransaction;
  purchaseData?: string;
  message?: string;
};

export const validatePurchaseFromAppStore = async ({
  purchaseToken,
  transactionId,
}: {
  purchaseToken?: string;
  transactionId?: string;
}): Promise<AppStoreValidationResult> => {
  try {
    const validPurchase = await axios.post<AppStoreValidationResult>(
      validatePurchaseUrlAppStore,
      {
        ...(purchaseToken ? { purchaseToken } : {}),
        ...(transactionId ? { transactionId } : {}),
      },
      {
        headers: {
          "x-api-key": listEasyApiKey,
        },
      },
    );

    return validPurchase.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data) {
      return error.response.data as AppStoreValidationResult;
    }
    throw new Error("unknown_error");
  }
};
