import "./global.css";
import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { View, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import { store } from "./src/store";
import { NavigationProvider, useNavigation } from "./src/context/NavigationContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { useAppDispatch } from "./src/store/hooks";
import { checkAuth } from "./src/store/actions/authActions";
import SplashScreen from "./src/pages/splash/SplashScreen";
import LoginPage from "./src/pages/login/LoginPage";
import SignupPage from "./src/pages/signup/SignupPage";
import DashboardPage from "./src/pages/dashboard/DashboardPage";
import BorrowersPage from "./src/pages/borrowers/BorrowersPage";
import UsersPage from "./src/pages/users/UsersPage";
import LoansPage from "./src/pages/loans/LoansPage";
import SettingsPage from "./src/pages/settings/SettingsPage";
import BottomTabBar from "./src/components/shared/BottomTabBar/BottomTabBar";

// Screens that show the bottom tab bar (ai uses the button but not the pill)
const TAB_SCREENS = new Set(["dashboard", "borrowers", "loans", "users", "ai", "settings"]);

function AppRouter() {
  const { screen, isLoggedIn, setLoggedIn, navigate } = useNavigation();
  const { isDark } = useTheme();
  const dispatch = useAppDispatch();

  // On startup: restore session from secure storage
  useEffect(() => {
    dispatch(checkAuth()).then((result) => {
      if (checkAuth.fulfilled.match(result)) {
        setLoggedIn(true);
        navigate("dashboard");
      }
    });
  }, []);

  const showTabBar = isLoggedIn && TAB_SCREENS.has(screen);

  const renderScreen = () => {
    switch (screen) {
      case "login":     return <LoginPage />;
      case "signup":    return <SignupPage />;
      case "dashboard":
      case "ai":        return <DashboardPage />;
      case "loans":     return <LoansPage />;
      case "borrowers": return <BorrowersPage />;
      case "users":     return <UsersPage />;
      case "settings":  return <SettingsPage />;
      default:          return <SplashScreen />;
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style={isDark ? "light" : "dark"} />
      {renderScreen()}
      {showTabBar && <BottomTabBar />}
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <NavigationProvider>
            <AppRouter />
          </NavigationProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
