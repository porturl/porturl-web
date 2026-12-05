export type ThemeMode = "system" | "light" | "dark";
export type ResolvedThemeMode = "light" | "dark";
export type ColorSource = "predefined" | "custom";
export type PaletteId =
  | "Default"
  | "Ocean"
  | "Forest"
  | "Sunset"
  | "Rose"
  | "Monochrome";

export interface ThemeTokens {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  canvas: string;
  category: string;
  card: string;
  elevated: string;
  iconBg: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  error: string;
  warning: string;
  success: string;
  info: string;
}

export interface PaletteDefinition {
  id: PaletteId;
  light: ThemeTokens;
  dark: ThemeTokens;
}

const SHARED_LIGHT_STATUS = {
  error: "#DC2626",
  warning: "#D97706",
  success: "#16A34A",
  info: "#0284C7",
} as const;

const SHARED_DARK_STATUS = {
  error: "#F87171",
  warning: "#FBBF24",
  success: "#4ADE80",
  info: "#38BDF8",
} as const;

export const PREDEFINED_PALETTES: Record<PaletteId, PaletteDefinition> = {
  Default: {
    id: "Default",
    light: {
      primary: "#4F46E5",
      onPrimary: "#FFFFFF",
      primaryContainer: "#E0E7FF",
      onPrimaryContainer: "#1E1B4B",
      secondary: "#475569",
      onSecondary: "#FFFFFF",
      secondaryContainer: "#E2E8F0",
      onSecondaryContainer: "#1E293B",
      canvas: "#F8FAFC",
      category: "#F1F5F9",
      card: "#FFFFFF",
      elevated: "#E8EEF5",
      iconBg: "#F1F5F9",
      border: "#CBD5E1",
      borderStrong: "#94A3B8",
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      ...SHARED_LIGHT_STATUS,
    },
    dark: {
      primary: "#818CF8",
      onPrimary: "#0F102B",
      primaryContainer: "#272B59",
      onPrimaryContainer: "#E0E7FF",
      secondary: "#94A3B8",
      onSecondary: "#0F172A",
      secondaryContainer: "#263143",
      onSecondaryContainer: "#E2E8F0",
      canvas: "#0E1117",
      category: "#161B26",
      card: "#1E2534",
      elevated: "#273044",
      iconBg: "#2A3448",
      border: "#2D3748",
      borderStrong: "#475569",
      textPrimary: "#F1F5F9",
      textSecondary: "#94A3B8",
      ...SHARED_DARK_STATUS,
    },
  },
  Ocean: {
    id: "Ocean",
    light: {
      primary: "#0369A1",
      onPrimary: "#FFFFFF",
      primaryContainer: "#E0F2FE",
      onPrimaryContainer: "#082F49",
      secondary: "#0F766E",
      onSecondary: "#FFFFFF",
      secondaryContainer: "#CCFBF1",
      onSecondaryContainer: "#134E4A",
      canvas: "#F4F8FB",
      category: "#EAF2F8",
      card: "#FFFFFF",
      elevated: "#DFEBF4",
      iconBg: "#EAF2F8",
      border: "#C3D8E8",
      borderStrong: "#8FB3CE",
      textPrimary: "#0C1E2E",
      textSecondary: "#436076",
      ...SHARED_LIGHT_STATUS,
    },
    dark: {
      primary: "#38BDF8",
      onPrimary: "#062436",
      primaryContainer: "#113B56",
      onPrimaryContainer: "#E0F2FE",
      secondary: "#2DD4BF",
      onSecondary: "#042F2E",
      secondaryContainer: "#13413F",
      onSecondaryContainer: "#CCFBF1",
      canvas: "#0B1219",
      category: "#121C26",
      card: "#1A2836",
      elevated: "#233447",
      iconBg: "#263A4E",
      border: "#263A4D",
      borderStrong: "#3E5B76",
      textPrimary: "#EDF5FB",
      textSecondary: "#8FA9BE",
      ...SHARED_DARK_STATUS,
    },
  },
  Forest: {
    id: "Forest",
    light: {
      primary: "#15803D",
      onPrimary: "#FFFFFF",
      primaryContainer: "#DCFCE7",
      onPrimaryContainer: "#052E16",
      secondary: "#3F6212",
      onSecondary: "#FFFFFF",
      secondaryContainer: "#ECFCCB",
      onSecondaryContainer: "#1A2E05",
      canvas: "#F5F8F6",
      category: "#EBF2EE",
      card: "#FFFFFF",
      elevated: "#E0EBE4",
      iconBg: "#EBF2EE",
      border: "#C4D9CC",
      borderStrong: "#8EB59E",
      textPrimary: "#0F2217",
      textSecondary: "#456352",
      ...SHARED_LIGHT_STATUS,
    },
    dark: {
      primary: "#4ADE80",
      onPrimary: "#052E16",
      primaryContainer: "#144026",
      onPrimaryContainer: "#DCFCE7",
      secondary: "#A3E635",
      onSecondary: "#1A2E05",
      secondaryContainer: "#293F14",
      onSecondaryContainer: "#ECFCCB",
      canvas: "#0C1410",
      category: "#131E18",
      card: "#1B2A22",
      elevated: "#24372C",
      iconBg: "#283D31",
      border: "#283D32",
      borderStrong: "#426352",
      textPrimary: "#EEF6F1",
      textSecondary: "#91AE9D",
      ...SHARED_DARK_STATUS,
    },
  },
  Sunset: {
    id: "Sunset",
    light: {
      primary: "#C2410C",
      onPrimary: "#FFFFFF",
      primaryContainer: "#FFEDD5",
      onPrimaryContainer: "#431407",
      secondary: "#B45309",
      onSecondary: "#FFFFFF",
      secondaryContainer: "#FEF3C7",
      onSecondaryContainer: "#451A03",
      canvas: "#FAF7F4",
      category: "#F3EDE6",
      card: "#FFFFFF",
      elevated: "#EAE1D7",
      iconBg: "#F3EDE6",
      border: "#DDD0C2",
      borderStrong: "#B8A28D",
      textPrimary: "#231710",
      textSecondary: "#665042",
      ...SHARED_LIGHT_STATUS,
    },
    dark: {
      primary: "#FB923C",
      onPrimary: "#2D1104",
      primaryContainer: "#4F2510",
      onPrimaryContainer: "#FFEDD5",
      secondary: "#FBBF24",
      onSecondary: "#2B1803",
      secondaryContainer: "#4A310B",
      onSecondaryContainer: "#FEF3C7",
      canvas: "#15110E",
      category: "#1E1814",
      card: "#29211B",
      elevated: "#352B23",
      iconBg: "#3B3027",
      border: "#3E3229",
      borderStrong: "#635143",
      textPrimary: "#F8F2EC",
      textSecondary: "#B49E8E",
      ...SHARED_DARK_STATUS,
    },
  },
  Rose: {
    id: "Rose",
    light: {
      primary: "#BE123C",
      onPrimary: "#FFFFFF",
      primaryContainer: "#FFE4E6",
      onPrimaryContainer: "#4C0519",
      secondary: "#9D174D",
      onSecondary: "#FFFFFF",
      secondaryContainer: "#FCE7F3",
      onSecondaryContainer: "#500724",
      canvas: "#FAF6F7",
      category: "#F3EAEF",
      card: "#FFFFFF",
      elevated: "#EBE0E6",
      iconBg: "#F3EAEF",
      border: "#DECBD5",
      borderStrong: "#B899AA",
      textPrimary: "#241019",
      textSecondary: "#684858",
      ...SHARED_LIGHT_STATUS,
    },
    dark: {
      primary: "#FB7185",
      onPrimary: "#3B0614",
      primaryContainer: "#521627",
      onPrimaryContainer: "#FFE4E6",
      secondary: "#F472B6",
      onSecondary: "#3B0721",
      secondaryContainer: "#4D1734",
      onSecondaryContainer: "#FCE7F3",
      canvas: "#150F12",
      category: "#1E151A",
      card: "#2A1D24",
      elevated: "#36262F",
      iconBg: "#3D2B35",
      border: "#402B36",
      borderStrong: "#664657",
      textPrimary: "#F8EFF3",
      textSecondary: "#B594A5",
      ...SHARED_DARK_STATUS,
    },
  },
  Monochrome: {
    id: "Monochrome",
    light: {
      primary: "#27272A",
      onPrimary: "#FFFFFF",
      primaryContainer: "#E4E4E7",
      onPrimaryContainer: "#18181B",
      secondary: "#52525B",
      onSecondary: "#FFFFFF",
      secondaryContainer: "#E4E4E7",
      onSecondaryContainer: "#27272A",
      canvas: "#F9FAFB",
      category: "#F2F3F5",
      card: "#FFFFFF",
      elevated: "#E8EAEE",
      iconBg: "#F2F3F5",
      border: "#D4D4D8",
      borderStrong: "#A1A1AA",
      textPrimary: "#111114",
      textSecondary: "#52525B",
      ...SHARED_LIGHT_STATUS,
    },
    dark: {
      primary: "#E4E4E7",
      onPrimary: "#18181B",
      primaryContainer: "#2E2E33",
      onPrimaryContainer: "#F4F4F5",
      secondary: "#A1A1AA",
      onSecondary: "#18181B",
      secondaryContainer: "#27272A",
      onSecondaryContainer: "#E4E4E7",
      canvas: "#0A0A0C",
      category: "#131316",
      card: "#1C1C21",
      elevated: "#26262C",
      iconBg: "#2C2C33",
      border: "#2E2E36",
      borderStrong: "#52525B",
      textPrimary: "#F4F4F5",
      textSecondary: "#A1A1AA",
      ...SHARED_DARK_STATUS,
    },
  },
};

export const PALETTE_ORDER: PaletteId[] = [
  "Default",
  "Ocean",
  "Forest",
  "Sunset",
  "Rose",
  "Monochrome",
];

export const QUICK_CUSTOM_SWATCHES = [
  "#4F46E5",
  "#2563EB",
  "#0891B2",
  "#059669",
  "#CA8A04",
  "#EA580C",
  "#DC2626",
  "#9333EA",
];

export function isValidPaletteId(value: string | null): value is PaletteId {
  return value !== null && value in PREDEFINED_PALETTES;
}

export function normalizeHexColor(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split("")
      .map((ch) => ch + ch)
      .join("");
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHexColor(hex) ?? "#4F46E5";
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) {
    return [0, 0, l];
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case rn:
      h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
      break;
    case gn:
      h = ((bn - rn) / d + 2) / 6;
      break;
    case bn:
      h = ((rn - gn) / d + 4) / 6;
      break;
  }
  return [h * 360, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(1, s));
  const lig = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (hue < 60) [rn, gn, bn] = [c, x, 0];
  else if (hue < 120) [rn, gn, bn] = [x, c, 0];
  else if (hue < 180) [rn, gn, bn] = [0, c, x];
  else if (hue < 240) [rn, gn, bn] = [0, x, c];
  else if (hue < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];
  return rgbToHex((rn + m) * 255, (gn + m) * 255, (bn + m) * 255);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Generates a complete, high-contrast light or dark token set from a single accent seed color.
 * Keeps surfaces calm and lightly tinted while guaranteeing >= 4.5:1 contrast for primary buttons.
 */
export function generateCustomTokens(
  seedHex: string,
  mode: ResolvedThemeMode,
): ThemeTokens {
  const [r, g, b] = hexToRgb(seedHex);
  const [hue, sat] = rgbToHsl(r, g, b);
  const secondaryHue = (hue + 24) % 360;

  if (mode === "light") {
    let primaryL = 0.44;
    const primaryS = Math.min(sat, 0.85);
    let primary = hslToHex(hue, primaryS, primaryL);
    // Ensure white text on primary achieves at least 4.5:1 WCAG AA contrast
    while (contrastRatio(primary, "#FFFFFF") < 4.5 && primaryL > 0.22) {
      primaryL -= 0.02;
      primary = hslToHex(hue, primaryS, primaryL);
    }
    const neutralS = Math.min(sat * 0.16, 0.12);
    const secondary = hslToHex(secondaryHue, Math.min(sat * 0.45, 0.35), 0.38);

    return {
      primary,
      onPrimary: "#FFFFFF",
      primaryContainer: hslToHex(hue, Math.min(sat * 0.75, 0.65), 0.92),
      onPrimaryContainer: hslToHex(hue, Math.min(sat * 0.75, 0.65), 0.18),
      secondary,
      onSecondary: "#FFFFFF",
      secondaryContainer: hslToHex(secondaryHue, Math.min(sat * 0.4, 0.35), 0.91),
      onSecondaryContainer: hslToHex(secondaryHue, Math.min(sat * 0.4, 0.35), 0.2),
      canvas: hslToHex(hue, neutralS, 0.975),
      category: hslToHex(hue, neutralS, 0.945),
      card: "#FFFFFF",
      elevated: hslToHex(hue, neutralS, 0.91),
      iconBg: hslToHex(hue, neutralS, 0.94),
      border: hslToHex(hue, neutralS * 1.4, 0.83),
      borderStrong: hslToHex(hue, neutralS * 1.4, 0.66),
      textPrimary: hslToHex(hue, Math.min(sat * 0.2, 0.16), 0.11),
      textSecondary: hslToHex(hue, Math.min(sat * 0.18, 0.14), 0.36),
      ...SHARED_LIGHT_STATUS,
    };
  }

  let primaryL = 0.72;
  const primaryS = Math.min(sat, 0.85);
  let primary = hslToHex(hue, primaryS, primaryL);
  const darkBase = hslToHex(hue, Math.min(sat * 0.22, 0.16), 0.08);
  while (contrastRatio(primary, darkBase) < 4.8 && primaryL < 0.86) {
    primaryL += 0.02;
    primary = hslToHex(hue, primaryS, primaryL);
  }
  const onPrimary =
    contrastRatio(primary, "#0B0D12") >= contrastRatio(primary, "#FFFFFF")
      ? hslToHex(hue, Math.min(sat * 0.6, 0.45), 0.1)
      : "#FFFFFF";
  const neutralS = Math.min(sat * 0.22, 0.16);
  const secondary = hslToHex(secondaryHue, Math.min(sat * 0.5, 0.45), 0.72);

  return {
    primary,
    onPrimary,
    primaryContainer: hslToHex(hue, Math.min(sat * 0.55, 0.45), 0.24),
    onPrimaryContainer: hslToHex(hue, Math.min(sat * 0.75, 0.68), 0.92),
    secondary,
    onSecondary: hslToHex(secondaryHue, Math.min(sat * 0.5, 0.45), 0.12),
    secondaryContainer: hslToHex(secondaryHue, Math.min(sat * 0.4, 0.32), 0.22),
    onSecondaryContainer: hslToHex(secondaryHue, Math.min(sat * 0.5, 0.45), 0.9),
    canvas: hslToHex(hue, neutralS, 0.07),
    category: hslToHex(hue, neutralS, 0.11),
    card: hslToHex(hue, neutralS, 0.155),
    elevated: hslToHex(hue, neutralS, 0.205),
    iconBg: hslToHex(hue, neutralS, 0.225),
    border: hslToHex(hue, neutralS * 1.2, 0.23),
    borderStrong: hslToHex(hue, neutralS * 1.2, 0.38),
    textPrimary: hslToHex(hue, Math.min(sat * 0.15, 0.12), 0.95),
    textSecondary: hslToHex(hue, Math.min(sat * 0.16, 0.14), 0.66),
    ...SHARED_DARK_STATUS,
  };
}

export function resolveThemeTokens(
  colorSource: ColorSource,
  predefinedPalette: PaletteId,
  customColor: string,
  mode: ResolvedThemeMode,
): ThemeTokens {
  if (colorSource === "custom") {
    return generateCustomTokens(customColor, mode);
  }
  const palette = PREDEFINED_PALETTES[predefinedPalette] ?? PREDEFINED_PALETTES.Default;
  return palette[mode];
}
