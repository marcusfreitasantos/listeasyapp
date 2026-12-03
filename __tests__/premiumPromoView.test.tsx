import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { ThemeProvider } from "styled-components/native";
import { darkTheme } from "@/src/global/theme";
import { PremiumPromoView } from "@/src/features/subscriptions/view/PremiumPromoView";
import { GlobalUserContext } from "@/src/context/userContext";
import { GlobalSubscriptionContext } from "@/src/context/subscriptionContext";

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockNext: string | string[] | undefined = "/lists";

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useLocalSearchParams: () => ({ next: mockNext }),
}));

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const renderPromo = ({
  anonymous = false,
  status,
}: {
  anonymous?: boolean;
  status?: "active" | "inactive";
}) =>
  render(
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
          <PremiumPromoView />
        </GlobalSubscriptionContext.Provider>
      </GlobalUserContext.Provider>
    </ThemeProvider>,
  );

describe("PremiumPromoView", () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockReplace.mockReset();
    mockNext = "/lists";
  });

  it("shows the offer and opens the existing plans flow", () => {
    const { getByText } = renderPromo({});

    expect(getByText("premium_promo_title")).toBeTruthy();
    expect(getByText("premium_promo_benefit_ads")).toBeTruthy();
    expect(getByText("premium_promo_benefit_history")).toBeTruthy();
    expect(getByText("premium_promo_benefit_budget")).toBeTruthy();

    fireEvent.press(getByText("premium_promo_cta"));
    expect(mockPush).toHaveBeenCalledWith("/subscriptions");
  });

  it("sends an anonymous user to signup", () => {
    const { getByText } = renderPromo({ anonymous: true });
    fireEvent.press(getByText("premium_promo_cta"));
    expect(mockPush).toHaveBeenCalledWith("/signup");
  });

  it("continues to lists or invitations without waiting for a network call", () => {
    const { getByText, rerender } = renderPromo({});
    fireEvent.press(getByText("premium_promo_skip"));
    expect(mockReplace).toHaveBeenCalledWith("/lists");

    mockNext = "/invitations";
    rerender(
      <ThemeProvider theme={darkTheme}>
        <GlobalUserContext.Provider
          value={{
            currentUser: { user: { uid: "user-1", isAnonymous: false } } as any,
            setCurrentUser: jest.fn(),
          }}
        >
          <GlobalSubscriptionContext.Provider
            value={{
              currentSubscription: null,
              setCurrentSubscription: jest.fn(),
            }}
          >
            <PremiumPromoView />
          </GlobalSubscriptionContext.Provider>
        </GlobalUserContext.Provider>
      </ThemeProvider>,
    );

    fireEvent.press(getByText("premium_promo_skip"));
    expect(mockReplace).toHaveBeenCalledWith("/invitations");
  });

  it("does not offer the purchase to an active subscriber", () => {
    const { queryByText } = renderPromo({ status: "active" });
    expect(queryByText("premium_promo_cta")).toBeNull();
    expect(mockReplace).toHaveBeenCalledWith("/lists");
  });
});
