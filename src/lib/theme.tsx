import { useEffect, useState, type ReactNode } from "react";
import { ThemeContext } from "./theme-context";
import {
  CATPPUCCIN_FLAVORS,
  THEME_FLAVOR_KEY,
  THEME_MODE_KEY,
  type CatppuccinFlavor,
  type ThemeMode,
} from "./theme-types";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "system";
    const saved = localStorage.getItem(THEME_MODE_KEY) as ThemeMode | null;
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
  });

  const [flavor, setFlavorState] = useState<CatppuccinFlavor>(() => {
    if (typeof window === "undefined") return "mocha";
    const saved = localStorage.getItem(THEME_FLAVOR_KEY) as CatppuccinFlavor | null;
    return saved === "mocha" || saved === "macchiato" || saved === "frappe" || saved === "latte"
      ? saved
      : "mocha";
  });

  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Listen to system prefers-color-scheme
  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setSystemIsDark(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  // Compute effective flavor
  let actualFlavor: CatppuccinFlavor = flavor;
  if (mode === "light") {
    actualFlavor = "latte";
  } else if (mode === "dark") {
    actualFlavor = flavor === "latte" ? "mocha" : flavor;
  } else {
    // system
    if (systemIsDark) {
      actualFlavor = flavor === "latte" ? "mocha" : flavor;
    } else {
      actualFlavor = "latte";
    }
  }

  const isDark = actualFlavor !== "latte";

  // Apply to document DOM
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", actualFlavor);
    if (isDark) {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
    root.style.colorScheme = isDark ? "dark" : "light";

    // Update meta theme-color
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const current = CATPPUCCIN_FLAVORS.find((f) => f.id === actualFlavor);
      if (current) {
        meta.setAttribute("content", current.base);
      }
    }
  }, [actualFlavor, isDark]);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    localStorage.setItem(THEME_MODE_KEY, newMode);
  };

  const setFlavor = (newFlavor: CatppuccinFlavor) => {
    setFlavorState(newFlavor);
    localStorage.setItem(THEME_FLAVOR_KEY, newFlavor);
    if (newFlavor === "latte") {
      setMode("light");
    } else if (mode === "light") {
      setMode("dark");
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        flavor,
        actualFlavor,
        isDark,
        setMode,
        setFlavor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
