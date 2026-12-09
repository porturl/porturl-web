import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CssBaseline, ThemeProvider, type Theme } from "@mui/material";
import { useBranding } from "../components/BrandingContext";
import { createAppTheme } from "./createAppTheme";
import {
  isValidPaletteId,
  normalizeHexColor,
  resolveThemeTokens,
  type ColorSource,
  type PaletteId,
  type ResolvedThemeMode,
  type ThemeMode,
  type ThemeTokens,
} from "./palettes";

export const STORAGE_KEY_THEME_MODE = "porturl-theme-mode";
export const STORAGE_KEY_COLOR_SOURCE = "porturl-color-source";
export const STORAGE_KEY_PALETTE = "porturl-predefined-palette";
export const STORAGE_KEY_CUSTOM_COLOR = "porturl-custom-color";
export const STORAGE_KEY_TRANSLUCENT_APPS = "porturl-translucent-apps";

const DEFAULT_CUSTOM_COLOR = "#4F46E5";

function safeGetStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string | null): void {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors when site data is restricted
  }
}

function readStoredThemeMode(): ThemeMode {
  const stored = safeGetStorage(STORAGE_KEY_THEME_MODE);
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return "system";
}

function readStoredColorSource(): ColorSource | null {
  const stored = safeGetStorage(STORAGE_KEY_COLOR_SOURCE);
  if (stored === "custom" || stored === "predefined") {
    return stored;
  }
  return null;
}

function readStoredPalette(): PaletteId | null {
  const stored = safeGetStorage(STORAGE_KEY_PALETTE);
  return isValidPaletteId(stored) ? stored : null;
}

function readStoredCustomColor(): string | null {
  const stored = safeGetStorage(STORAGE_KEY_CUSTOM_COLOR);
  return stored ? normalizeHexColor(stored) : null;
}

function readStoredTranslucentApps(): boolean {
  return safeGetStorage(STORAGE_KEY_TRANSLUCENT_APPS) === "true";
}

function getSystemMode(): ResolvedThemeMode {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function syncDocumentThemeMeta(mode: ThemeMode, themeColor: string): void {
  if (typeof document === "undefined") return;
  const colorSchemeValue = mode === "system" ? "light dark" : mode;
  let schemeMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]',
  );
  if (!schemeMeta) {
    schemeMeta = document.createElement("meta");
    schemeMeta.name = "color-scheme";
    document.head.appendChild(schemeMeta);
  }
  schemeMeta.content = colorSchemeValue;

  let themeColorMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (!themeColorMeta) {
    themeColorMeta = document.createElement("meta");
    themeColorMeta.name = "theme-color";
    document.head.appendChild(themeColorMeta);
  }
  themeColorMeta.content = themeColor;
}

interface AppThemeContextValue {
  themeMode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  systemMode: ResolvedThemeMode;
  colorSource: ColorSource;
  predefinedPalette: PaletteId;
  customColor: string;
  translucentAppBackground: boolean;
  brandHasColorScheme: boolean;
  colorLockedByBranding: boolean;
  hasUserColorPreference: boolean;
  tokens: ThemeTokens;
  muiTheme: Theme;
  setThemeMode: (mode: ThemeMode) => void;
  setColorSource: (source: ColorSource) => void;
  setPredefinedPalette: (palette: PaletteId) => void;
  setCustomColor: (hex: string) => void;
  clearUserColorPreference: () => void;
  setTranslucentAppBackground: (translucent: boolean) => void;
}

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

export const AppThemeProvider = ({ children }: { children: ReactNode }) => {
  const { branding } = useBranding();

  const [themeMode, setThemeModeState] = useState<ThemeMode>(readStoredThemeMode);
  const [systemMode, setSystemMode] = useState<ResolvedThemeMode>(getSystemMode);
  const [userColorSource, setUserColorSourceState] =
    useState<ColorSource | null>(readStoredColorSource);
  const [userPalette, setUserPaletteState] = useState<PaletteId | null>(
    readStoredPalette,
  );
  const [userCustomColor, setUserCustomColorState] = useState<string | null>(
    readStoredCustomColor,
  );
  const [translucentAppBackground, setTranslucentAppBackgroundState] =
    useState<boolean>(readStoredTranslucentApps);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemMode(event.matches ? "dark" : "light");
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY_THEME_MODE || event.key === null) {
        setThemeModeState(readStoredThemeMode());
      }
      if (event.key === STORAGE_KEY_COLOR_SOURCE || event.key === null) {
        setUserColorSourceState(readStoredColorSource());
      }
      if (event.key === STORAGE_KEY_PALETTE || event.key === null) {
        setUserPaletteState(readStoredPalette());
      }
      if (event.key === STORAGE_KEY_CUSTOM_COLOR || event.key === null) {
        setUserCustomColorState(readStoredCustomColor());
      }
      if (event.key === STORAGE_KEY_TRANSLUCENT_APPS || event.key === null) {
        setTranslucentAppBackgroundState(readStoredTranslucentApps());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const brandHasColorScheme =
    branding.colorSource === "predefined" || branding.colorSource === "custom";
  const colorLockedByBranding =
    brandHasColorScheme && branding.allowUserColorOverride === false;
  const hasUserColorPreference =
    userColorSource !== null ||
    userPalette !== null ||
    userCustomColor !== null;

  const useBrandColor =
    brandHasColorScheme && (colorLockedByBranding || !hasUserColorPreference);

  const colorSource: ColorSource = useBrandColor
    ? branding.colorSource!
    : (userColorSource ??
      (userCustomColor && !userPalette ? "custom" : "predefined"));
  const predefinedPalette: PaletteId = useBrandColor
    ? (branding.predefinedPalette ?? "Default")
    : (userPalette ?? branding.predefinedPalette ?? "Default");
  const customColor: string = useBrandColor
    ? (branding.customColor ?? DEFAULT_CUSTOM_COLOR)
    : (userCustomColor ?? branding.customColor ?? DEFAULT_CUSTOM_COLOR);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    // Remove stored value when returning to system default
    safeSetStorage(STORAGE_KEY_THEME_MODE, mode === "system" ? null : mode);
  }, []);

  const setColorSource = useCallback(
    (source: ColorSource) => {
      if (colorLockedByBranding) return;
      setUserColorSourceState(source);
      safeSetStorage(STORAGE_KEY_COLOR_SOURCE, source);
    },
    [colorLockedByBranding],
  );

  const setPredefinedPalette = useCallback(
    (palette: PaletteId) => {
      if (colorLockedByBranding) return;
      setUserColorSourceState("predefined");
      setUserPaletteState(palette);
      safeSetStorage(STORAGE_KEY_COLOR_SOURCE, "predefined");
      safeSetStorage(STORAGE_KEY_PALETTE, palette);
    },
    [colorLockedByBranding],
  );

  const setCustomColor = useCallback(
    (hex: string) => {
      if (colorLockedByBranding) return;
      const normalized = normalizeHexColor(hex);
      if (!normalized) return;
      setUserColorSourceState("custom");
      setUserCustomColorState(normalized);
      safeSetStorage(STORAGE_KEY_COLOR_SOURCE, "custom");
      safeSetStorage(STORAGE_KEY_CUSTOM_COLOR, normalized);
    },
    [colorLockedByBranding],
  );

  const clearUserColorPreference = useCallback(() => {
    setUserColorSourceState(null);
    setUserPaletteState(null);
    setUserCustomColorState(null);
    safeSetStorage(STORAGE_KEY_COLOR_SOURCE, null);
    safeSetStorage(STORAGE_KEY_PALETTE, null);
    safeSetStorage(STORAGE_KEY_CUSTOM_COLOR, null);
  }, []);

  const setTranslucentAppBackground = useCallback((translucent: boolean) => {
    setTranslucentAppBackgroundState(translucent);
    safeSetStorage(
      STORAGE_KEY_TRANSLUCENT_APPS,
      translucent ? "true" : "false",
    );
  }, []);

  const resolvedMode: ResolvedThemeMode =
    themeMode === "system" ? systemMode : themeMode;

  const tokens = useMemo(
    () =>
      resolveThemeTokens(
        colorSource,
        predefinedPalette,
        customColor,
        resolvedMode,
      ),
    [colorSource, predefinedPalette, customColor, resolvedMode],
  );

  const muiTheme = useMemo(
    () => createAppTheme(tokens, resolvedMode),
    [tokens, resolvedMode],
  );

  useEffect(() => {
    syncDocumentThemeMeta(themeMode, tokens.category);
  }, [themeMode, tokens.category]);

  const value = useMemo<AppThemeContextValue>(
    () => ({
      themeMode,
      resolvedMode,
      systemMode,
      colorSource,
      predefinedPalette,
      customColor,
      translucentAppBackground,
      brandHasColorScheme,
      colorLockedByBranding,
      hasUserColorPreference,
      tokens,
      muiTheme,
      setThemeMode,
      setColorSource,
      setPredefinedPalette,
      setCustomColor,
      clearUserColorPreference,
      setTranslucentAppBackground,
    }),
    [
      themeMode,
      resolvedMode,
      systemMode,
      colorSource,
      predefinedPalette,
      customColor,
      translucentAppBackground,
      brandHasColorScheme,
      colorLockedByBranding,
      hasUserColorPreference,
      tokens,
      muiTheme,
      setThemeMode,
      setColorSource,
      setPredefinedPalette,
      setCustomColor,
      clearUserColorPreference,
      setTranslucentAppBackground,
    ],
  );

  return (
    <AppThemeContext.Provider value={value}>
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppThemeContext.Provider>
  );
};

export function useAppTheme(): AppThemeContextValue {
  const ctx = useContext(AppThemeContext);
  if (!ctx) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return ctx;
}
