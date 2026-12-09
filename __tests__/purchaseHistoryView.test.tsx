import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider } from "styled-components/native";
import { darkTheme } from "@/src/global/theme";
import { PurchaseHistoryView } from "@/src/features/purchases/view/PurchaseHistoryView";
import { GlobalUserContext } from "@/src/context/userContext";
import { GlobalSubscriptionContext } from "@/src/context/subscriptionContext";
import { GlobalProductsContext } from "@/src/context/productsContext";
import { getPurchasesForUser } from "@/src/services/firebase/purchases";

const mockPush = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
}));

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "pt-BR" },
  }),
}));

jest.mock(
  "@/src/features/observability/viewModel/useObservabilityViewModel",
  () => ({
    useObservabilityViewModel: () => ({
      logHandledError: jest.fn(),
      logAnalyticsEvent: jest.fn(),
    }),
  }),
);

jest.mock("@/src/services/firebase/purchases", () => ({
  getPurchasesForUser: jest.fn(),
  savePurchaseSnapshot: jest.fn(),
}));

jest.mock("@/src/components/loadingSpinner", () => {
  const { Text } = require("react-native");
  return {
    __esModule: true,
    LoadingSpinner: () => <Text>loading-spinner</Text>,
  };
});

const mockGetPurchases = getPurchasesForUser as jest.Mock;

const renderHistory = ({
  status,
  anonymous = false,
}: {
  status?: "active" | "inactive";
  anonymous?: boolean;
}) =>
  render(
    <GestureHandlerRootView>
    <ThemeProvider theme={darkTheme}>
      <GlobalUserContext.Provider
        value={{
          currentUser: {
            user: { uid: "user-1", isAnonymous: anonymous },
          } as any,
          setCurrentUser: jest.fn(),
        }}
      >
        <GlobalSubscriptionContext.Provider
          value={{
            currentSubscription: status
              ? ({ status, userId: "user-1" } as any)
              : null,
            setCurrentSubscription: jest.fn(),
          }}
        >
          <GlobalProductsContext.Provider
            value={{
              currentProducts: null,
              setCurrentProducts: jest.fn(),
              currency: "BRL",
              setCurrency: jest.fn(),
              productIds: [],
            }}
          >
            <PurchaseHistoryView />
          </GlobalProductsContext.Provider>
        </GlobalSubscriptionContext.Provider>
      </GlobalUserContext.Provider>
    </ThemeProvider>
    </GestureHandlerRootView>,
  );

describe("PurchaseHistoryView", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockGetPurchases.mockReset();
  });

  it("explains the benefit and opens the existing plans flow without premium", async () => {
    const { getByText } = await renderHistory({});

    expect(getByText("purchase_history_locked_title")).toBeTruthy();
    fireEvent.press(getByText("see_essencial_plan"));
    expect(mockPush).toHaveBeenCalledWith("/subscriptions");
    expect(mockGetPurchases).not.toHaveBeenCalled();
  });

  it("sends an anonymous user to signup", async () => {
    const { getByText } = await renderHistory({ anonymous: true });
    fireEvent.press(getByText("see_essencial_plan"));
    expect(mockPush).toHaveBeenCalledWith("/signup");
  });

  it("shows an empty history for a subscriber", async () => {
    mockGetPurchases.mockResolvedValue([]);
    const { findByText, findAllByText, queryByText } = await renderHistory({
      status: "active",
    });
    expect(await findByText("no_purchases_found")).toBeTruthy();
    expect(await findByText("purchase_history_empty_hint")).toBeTruthy();
    expect(await findAllByText("purchase_history_screen_title")).toHaveLength(1);
    expect(await findByText("spent_last_six_months")).toBeTruthy();
    expect(await findByText("six_month_report_intro")).toBeTruthy();
    expect(queryByText("spending_reports")).toBeNull();
    expect(queryByText("purchase_history")).toBeNull();
  });

  it("shows the saved purchase and an incomplete legacy total", async () => {
    mockGetPurchases.mockResolvedValue([
      {
        id: "purchase-1",
        listId: "list-1",
        title: "Mercado",
        items: [
          {
            id: "item-1",
            name: "Arroz",
            price: 1000,
            quantity: 2,
            details: "",
          },
        ],
        totalPrice: 2000,
        authorId: "user-1",
        completedByUserId: "user-1",
        completedLocalDate: "2026-12-03",
      },
      {
        id: "purchase-legacy",
        listId: "list-old",
        title: "Feira",
        authorId: "user-1",
        completedByUserId: "user-1",
        completedLocalDate: "2026-11-01",
      },
    ]);

    const { findByText, getByText, getByTestId, queryByText } = await renderHistory({
      status: "active",
    });

    expect(await findByText("Mercado")).toBeTruthy();
    expect(getByTestId("spending-bar-chart")).toBeTruthy();
    expect(getByText("spent_last_six_months")).toBeTruthy();
    expect(getByText("items_last_six_months")).toBeTruthy();
    expect(getByText("average_last_six_months")).toBeTruthy();
    expect(getByText("six_month_report_intro")).toBeTruthy();
    expect(queryByText("spending_reports")).toBeNull();
    expect(queryByText("period_last_30")).toBeNull();
    expect(getByText("Feira")).toBeTruthy();
    expect(getByText("purchase_total_unavailable")).toBeTruthy();

    fireEvent.press(getByText("Mercado"));
    await waitFor(() => {
      expect(getByText(/Arroz/)).toBeTruthy();
    });
  });

  it("shows a retry state when the history cannot be loaded", async () => {
    mockGetPurchases.mockRejectedValue(new Error("offline"));
    const { findByText } = await renderHistory({ status: "active" });
    expect(await findByText("purchase_history_error")).toBeTruthy();
  });
});
