import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  isValidPaletteId,
  normalizeHexColor,
  type ColorSource,
  type PaletteId,
} from "../theme/palettes";

export interface BrandingState {
  name: string;
  logo?: string | null;
  logoUrl?: string | null;
  customized?: boolean;
  defaultName?: string;
  defaultLogoUrl?: string | null;
  colorSource?: ColorSource | null;
  predefinedPalette?: PaletteId | null;
  customColor?: string | null;
  allowUserColorOverride: boolean;
}

export const DEFAULT_BRANDING: BrandingState = {
  name: "porturl",
  logo: null,
  logoUrl: null,
  customized: false,
  defaultName: "porturl",
  defaultLogoUrl: null,
  colorSource: null,
  predefinedPalette: null,
  customColor: null,
  allowUserColorOverride: true,
};

interface BrandingContextValue {
  branding: BrandingState;
  setBranding: (next: BrandingState) => void;
}

const BrandingContext = createContext<BrandingContextValue | undefined>(
  undefined,
);

export const resolveBrandingLogoUrl = (
  logoUrl: string | null | undefined,
  backendBaseUrl: string,
): string | null => {
  if (!logoUrl || !logoUrl.trim()) {
    return null;
  }
  const trimmed = logoUrl.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${backendBaseUrl.replace(/\/$/, "")}${trimmed}`;
  }
  return `${backendBaseUrl.replace(/\/$/, "")}/api/images/${trimmed}`;
};

export interface RawBrandingPayload {
  name?: string | null;
  logo?: string | null;
  logoUrl?: string | null;
  customized?: boolean | null;
  defaultName?: string | null;
  defaultLogoUrl?: string | null;
  colorSource?: string | null;
  predefinedPalette?: string | null;
  customColor?: string | null;
  allowUserColorOverride?: boolean | null;
}

export const parseBrandingPayload = (
  raw: RawBrandingPayload | null | undefined,
  backendBaseUrl: string,
): BrandingState => {
  if (!raw) {
    return DEFAULT_BRANDING;
  }

  const name =
    typeof raw.name === "string" && raw.name.trim().length > 0
      ? raw.name.trim()
      : DEFAULT_BRANDING.name;
  const logo =
    typeof raw.logo === "string" && raw.logo.trim().length > 0
      ? raw.logo.trim()
      : null;
  const logoUrl = resolveBrandingLogoUrl(raw.logoUrl ?? logo, backendBaseUrl);

  const normalizedSource =
    typeof raw.colorSource === "string"
      ? raw.colorSource.trim().toLowerCase()
      : "";
  const colorSource: ColorSource | null =
    normalizedSource === "predefined" || normalizedSource === "custom"
      ? normalizedSource
      : null;

  const predefinedPalette: PaletteId | null =
    colorSource === "predefined"
      ? isValidPaletteId(raw.predefinedPalette)
        ? raw.predefinedPalette
        : "Default"
      : null;

  const customColor: string | null =
    colorSource === "custom"
      ? (raw.customColor && normalizeHexColor(raw.customColor)) || "#4F46E5"
      : null;

  const allowUserColorOverride =
    typeof raw.allowUserColorOverride === "boolean"
      ? raw.allowUserColorOverride
      : true;

  return {
    name,
    logo,
    logoUrl,
    customized: Boolean(raw.customized),
    defaultName:
      typeof raw.defaultName === "string" && raw.defaultName.trim().length > 0
        ? raw.defaultName.trim()
        : DEFAULT_BRANDING.name,
    defaultLogoUrl: resolveBrandingLogoUrl(raw.defaultLogoUrl, backendBaseUrl),
    colorSource,
    predefinedPalette,
    customColor,
    allowUserColorOverride,
  };
};

const inferFaviconType = (url: string): string | undefined => {
  const clean = url.split("?")[0].toLowerCase();
  if (clean.endsWith(".svg")) return "image/svg+xml";
  if (clean.endsWith(".png")) return "image/png";
  if (clean.endsWith(".webp")) return "image/webp";
  if (clean.endsWith(".ico")) return "image/x-icon";
  if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
  return undefined;
};

const applyFavicon = (logoUrl?: string | null) => {
  const head = document.head;
  if (!head) return;

  let primary = document.getElementById(
    "app-favicon",
  ) as HTMLLinkElement | null;
  if (!primary) {
    primary = document.createElement("link");
    primary.id = "app-favicon";
    primary.rel = "icon";
    head.appendChild(primary);
  }

  const fallback = document.getElementById(
    "app-favicon-fallback",
  ) as HTMLLinkElement | null;

  if (logoUrl) {
    primary.href = logoUrl;
    const mimeType = inferFaviconType(logoUrl);
    if (mimeType) {
      primary.type = mimeType;
    } else {
      primary.removeAttribute("type");
    }
    if (fallback) {
      fallback.href = logoUrl;
    }
  } else {
    primary.href = "/favicon.svg";
    primary.type = "image/svg+xml";
    if (fallback) {
      fallback.href = "/favicon.ico";
    }
  }
};

export const BrandingProvider = ({
  initialBranding,
  children,
}: {
  initialBranding?: BrandingState;
  children: ReactNode;
}) => {
  const [branding, setBranding] = useState<BrandingState>(
    initialBranding ?? DEFAULT_BRANDING,
  );

  useEffect(() => {
    applyFavicon(branding.logoUrl);
  }, [branding.logoUrl]);

  useEffect(() => {
    if (!document.title || document.title.toLowerCase() === "porturl") {
      document.title = branding.name || DEFAULT_BRANDING.name;
    }
  }, [branding.name]);

  const value = useMemo(
    () => ({
      branding,
      setBranding,
    }),
    [branding],
  );

  return (
    <BrandingContext.Provider value={value}>
      {children}
    </BrandingContext.Provider>
  );
};

export const useBranding = (): BrandingContextValue => {
  const context = useContext(BrandingContext);
  if (!context) {
    throw new Error("useBranding must be used within BrandingProvider");
  }
  return context;
};
