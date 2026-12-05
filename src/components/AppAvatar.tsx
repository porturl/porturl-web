import { useState } from "react";
import { Box, type SxProps, type Theme } from "@mui/material";

const LIGHT_MONOGRAM_BG = [
  "#E0E7FF", // Indigo
  "#E0F2FE", // Sky
  "#DCFCE7", // Emerald
  "#FFEDD5", // Amber
  "#FFE4E6", // Rose
  "#F3E8FF", // Violet
  "#CCFBF1", // Teal
  "#FEF3C7", // Gold
];

const LIGHT_MONOGRAM_FG = [
  "#3730A3",
  "#075985",
  "#166534",
  "#9A3412",
  "#9F1239",
  "#6B21A8",
  "#115E59",
  "#92400E",
];

const DARK_MONOGRAM_BG = [
  "#272B59",
  "#113B56",
  "#144026",
  "#4F2510",
  "#521627",
  "#3B1E54",
  "#13413F",
  "#4A310B",
];

const DARK_MONOGRAM_FG = [
  "#C7D2FE",
  "#BAE6FD",
  "#BBF7D0",
  "#FED7AA",
  "#FECDD3",
  "#E9D5FF",
  "#99F6E4",
  "#FDE68A",
];

function hashName(name: string): number {
  const normalized = name.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function extractInitials(name?: string): string {
  const words = (name ?? "")
    .trim()
    .split(/[\s_-]+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase();
  return (words[0].slice(0, 1) + words[1].slice(0, 1)).toUpperCase();
}

export interface AppAvatarProps {
  name?: string;
  iconUrl?: string;
  size: number;
  sx?: SxProps<Theme>;
}

/**
 * Renders an application icon with crisp object-fit: contain and automatically
 * falls back to a deterministic colored monogram when no icon is configured or
 * the image fails to load.
 */
export const AppAvatar = ({ name, iconUrl, size, sx }: AppAvatarProps) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(iconUrl) && failedUrl !== iconUrl;

  const initials = extractInitials(name);
  const paletteIndex = hashName(name ?? "") % LIGHT_MONOGRAM_BG.length;
  const fontSize = Math.round(size * (initials.length > 1 ? 0.36 : 0.44));
  const borderRadius = Math.round(size * 0.24);

  return (
    <Box
      sx={[
        (theme) => {
          const isDark = theme.palette.mode === "dark";
          const bgColor = isDark
            ? DARK_MONOGRAM_BG[paletteIndex]
            : LIGHT_MONOGRAM_BG[paletteIndex];
          const fgColor = isDark
            ? DARK_MONOGRAM_FG[paletteIndex]
            : LIGHT_MONOGRAM_FG[paletteIndex];

          return {
            width: size,
            height: size,
            flexShrink: 0,
            borderRadius: `${borderRadius}px`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            userSelect: "none",
            ...(showImage
              ? {
                  bgcolor: "transparent",
                }
              : {
                  bgcolor: bgColor,
                  color: fgColor,
                  fontSize: `${fontSize}px`,
                  fontWeight: 600,
                  lineHeight: 1,
                }),
          };
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {showImage ? (
        <Box
          component="img"
          src={iconUrl}
          alt={name ?? ""}
          onError={() => setFailedUrl(iconUrl ?? null)}
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      ) : (
        initials
      )}
    </Box>
  );
};
