import "./global.css";
import { StatusBar } from "expo-status-bar";
import { View, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationProvider, useNavigation } from "./src/context/NavigationContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import SplashScreen from "./src/pages/splash/SplashScreen";
import LoginPage from "./src/pages/login/LoginPage";
import SignupPage from "./src/pages/signup/SignupPage";
import SettingsPage from "./src/pages/settings/SettingsPage";
import BottomTabBar from "./src/components/shared/BottomTabBar";

// Tab bar only shown on authenticated screens (settings, future dashboard)
const TAB_SCREENS = new Set(["settings"]);

function AppRouter() {
  const { screen, isLoggedIn } = useNavigation();
  const { isDark } = useTheme();

  const showTabBar = isLoggedIn && TAB_SCREENS.has(screen);

  const renderScreen = () => {
    switch (screen) {
      case "login":    return <LoginPage />;
      case "signup":   return <SignupPage />;
      case "settings": return <SettingsPage />;
      default:         return <SplashScreen />;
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
