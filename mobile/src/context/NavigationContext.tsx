import React, { createContext, useContext, useState } from "react";
import { Screen } from "../types/navigation";

interface NavigationContextType {
  screen: Screen;
  navigate: (screen: Screen) => void;
  isLoggedIn: boolean;
  setLoggedIn: (value: boolean) => void;
}

const NavigationContext = createContext<NavigationContextType>({
  screen: "landing",
  navigate: () => {},
  isLoggedIn: false,
  setLoggedIn: () => {},
});

export function NavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [screen, setScreen] = useState<Screen>("landing");
  const [isLoggedIn, setLoggedIn] = useState(false);

  return (
    <NavigationContext.Provider value={{ screen, navigate: setScreen, isLoggedIn, setLoggedIn }}>
      {children}
    </NavigationContext.Provider>
  );
}

export const useNavigation = () => useContext(NavigationContext);
