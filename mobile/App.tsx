import "./global.css";
import { StatusBar } from "expo-status-bar";
import { View, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationProvider, useNavigation } from "./src/context/NavigationContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import LandingPage from "./src/pages/landing/LandingPage";
import LoginPage from "./src/pages/login/LoginPage";
import SignupPage from "./src/pages/signup/SignupPage";
import SettingsPage from "./src/pages/settings/SettingsPage";
import BottomTabBar from "./src/components/shared/BottomTabBar";

const TAB_SCREENS = new Set(["landing", "settings"]);

function AppRouter() {
  const { screen } = useNavigation();
  const { isDark } = useTheme();

  const showTabBar = TAB_SCREENS.has(screen);

  const renderScreen = () => {
    switch (screen) {
      case "login":
        return <LoginPage />;
      case "signup":
        return <SignupPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <LandingPage />;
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
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationProvider>
          <AppRouter />
        </NavigationProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
