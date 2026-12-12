import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Drawer } from "expo-router/drawer";
import { Dimensions } from "react-native";
import { Header } from "@/src/components/header";
import { DrawerCustomContent } from "@/src/components/drawerCustomContent";
import { FeatherIconName } from "@/@types/icons";
import { useContext } from "react";
import { GlobalUserContext } from "@/src/context/userContext";
import { GlobalSubscriptionContext } from "@/src/context/subscriptionContext";
import {
  hasActiveSubscription,
  historyMenuRoute,
} from "@/src/features/subscriptions/model/premiumAccess";
import { useTranslation } from "react-i18next";

export default function Layout() {
  const { t } = useTranslation();
  const { currentUser } = useContext(GlobalUserContext);
  const { currentSubscription } = useContext(GlobalSubscriptionContext);
  const windowWidth = Dimensions.get("window").width;
  const drawerWidth = (windowWidth * 80) / 100;
  const showSubs = !currentUser?.user.isAnonymous;

  const drawerItems = [
    {
      route: "lists",
      title: t("my_lists"),
      iconName: "list" as FeatherIconName,
      showItem: true,
    },
    {
      route: historyMenuRoute(hasActiveSubscription(currentSubscription)),
      title: t("purchase_history"),
      iconName: "clock" as FeatherIconName,
      showItem: true,
    },
    {
      route: "profile",
      title: t("profile"),
      iconName: "user" as FeatherIconName,
      showItem: !currentUser?.user.isAnonymous,
    },
    {
      route: "invitations",
      title: t("invitations"),
      iconName: "file-plus" as FeatherIconName,
      showItem: !currentUser?.user.isAnonymous,
    },
    {
      route: "subscriptions",
      title: t("subscriptions"),
      iconName: "credit-card" as FeatherIconName,
      showItem: showSubs,
    },
  ];

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        screenOptions={{
          drawerStyle: { width: drawerWidth, borderTopEndRadius: 0 },
          header: () => {
            return <Header />;
          },
        }}
        drawerContent={() => (
          <DrawerCustomContent
            items={drawerItems.filter((item) => item.showItem)}
          />
        )}
      >
        <Drawer.Screen name="profile" />
        <Drawer.Screen name="invitations" />
        <Drawer.Screen name="sharedLists" />
        <Drawer.Screen name="lists/index" />
        <Drawer.Screen name="subscriptions" />
        <Drawer.Screen name="purchaseHistory" />
        <Drawer.Screen name="lists/[id]" />
      </Drawer>
    </GestureHandlerRootView>
  );
}
