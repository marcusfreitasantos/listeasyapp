import type { User } from "@react-native-firebase/auth";

type UserContextType = {
  currentUser: { user: User } | null;
  setCurrentUser: (user: { user: User } | null) => void;
};

export { UserContextType };
