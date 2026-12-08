import axios from "axios";
import Constants from "expo-constants";

const listEasyApiKey = Constants.expoConfig?.extra?.listEasyApiKey ?? null;

export const getUserByEmail = async (email: string) => {
  if (!listEasyApiKey) {
    throw new Error("No API key found");
  }

  try {
    const getUserByEmailUrl =
      "https://getuserbyemailinfirebaseauth-ttyxjwblsa-uc.a.run.app";

    const response = await axios.get(getUserByEmailUrl, {
      params: { user_email: email },
      headers: {
        "x-api-key": listEasyApiKey,
      },
    });

    return response.data;
  } catch {
    throw new Error("services.firebase_auth.user_fetch_error");
  }
};

export const deleteUserData = async (userId: string, purchaseToken: string) => {
  if (!listEasyApiKey) {
    throw new Error("No API key found");
  }

  try {
    const deleteUserDataUrl = "https://deleteuserdata-ttyxjwblsa-uc.a.run.app";

    const response = await axios.post(
      deleteUserDataUrl,
      {
        userId,
        purchaseToken,
      },
      {
        headers: {
          "x-api-key": listEasyApiKey,
        },
      },
    );

    return response;
  } catch {
    throw new Error("unknown_error");
  }
};
