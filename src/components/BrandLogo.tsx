import { useId, useState } from "react";
import { Box, type SxProps, type Theme } from "@mui/material";

export interface BrandLogoProps {
  logoUrl?: string | null;
  size?: number;
  alt?: string;
  sx?: SxProps<Theme>;
}

/**
 * Renders the configured brand logo image if available, falling back to the
 * default PortURL vector icon when unset or if the custom image fails to load.
 */
export const BrandLogo = ({
  logoUrl,
  size = 28,
  alt = "",
  sx,
}: BrandLogoProps) => {
  const uid = useId().replace(/:/g, "");
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showCustomImage = Boolean(logoUrl) && failedUrl !== logoUrl;
  const gradientId = `porturl-bg-${uid}`;
  const maskId = `porturl-keyhole-${uid}`;
  const isDecorative = alt === "";

  return (
    <Box
      sx={[
        {
          width: size,
          height: size,
          flexShrink: 0,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: `${Math.round(size * 0.22)}px`,
          overflow: "hidden",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {showCustomImage ? (
        <Box
          component="img"
          src={logoUrl!}
          alt={alt}
          width={size}
          height={size}
          onError={() => setFailedUrl(logoUrl ?? null)}
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          width={size}
          height={size}
          aria-hidden={isDecorative ? "true" : undefined}
          role={isDecorative ? undefined : "img"}
          aria-label={isDecorative ? undefined : alt}
          focusable="false"
          style={{ display: "block", width: "100%", height: "100%" }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <mask id={maskId}>
              <rect width="100" height="100" fill="white" />
              <circle cx="50" cy="42" r="6" fill="black" />
              <path
                d="M48 46 H52 V58 H60 V62 H52 V66 H57 V70 H52 V72 H48 Z"
                fill="black"
              />
            </mask>
          </defs>
          <rect width="100" height="100" rx="22" fill={`url(#${gradientId})`} />
          <path
            d="M25 80 H75 V45 C75 31.19 63.81 20 50 20 C36.19 20 25 31.19 25 45 V80 Z"
            fill="#FFFFFF"
            mask={`url(#${maskId})`}
          />
        </svg>
      )}
    </Box>
  );
};
