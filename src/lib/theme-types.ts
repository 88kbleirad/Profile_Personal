export type ThemeMode = "light" | "dark" | "system";
export type CatppuccinFlavor = "latte" | "frappe" | "macchiato" | "mocha";

export interface FlavorInfo {
  id: CatppuccinFlavor;
  name: string;
  description: string;
  isDark: boolean;
  accent: string;
  base: string;
  text: string;
}

export const CATPPUCCIN_FLAVORS: FlavorInfo[] = [
  {
    id: "mocha",
    name: "Mocha",
    description: "Tối đậm (Mặc định)",
    isDark: true,
    accent: "#89b4fa",
    base: "#1e1e2e",
    text: "#cdd6f4",
  },
  {
    id: "macchiato",
    name: "Macchiato",
    description: "Tối trung tính",
    isDark: true,
    accent: "#8aadf4",
    base: "#24273a",
    text: "#cad3f5",
  },
  {
    id: "frappe",
    name: "Frappé",
    description: "Tối êm dịu",
    isDark: true,
    accent: "#8caaee",
    base: "#303446",
    text: "#c6d0f5",
  },
  {
    id: "latte",
    name: "Latte",
    description: "Sáng thanh lịch",
    isDark: false,
    accent: "#1e66f5",
    base: "#eff1f5",
    text: "#4c4f69",
  },
];

export const THEME_MODE_KEY = "catppuccin-mode";
export const THEME_FLAVOR_KEY = "catppuccin-flavor";

export interface ThemeContextType {
  mode: ThemeMode;
  flavor: CatppuccinFlavor;
  actualFlavor: CatppuccinFlavor;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  setFlavor: (flavor: CatppuccinFlavor) => void;
}

