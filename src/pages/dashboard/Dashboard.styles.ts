import type { SxProps, Theme } from "@mui/material";

export const listAppCardSx: SxProps<Theme> = {
  mb: 0.5,
  display: "flex",
  alignItems: "center",
  transition: "all 0.2s ease-in-out",
  borderRadius: 1,
  cursor: "pointer",
  width: "100%",
  textDecoration: "none",
  color: "inherit",
  "&:hover": {
    borderColor: "primary.main",
    boxShadow: "0 2px 8px 0 rgba(0,0,0,0.05)",
  },
};

export const listAppAvatarSx: SxProps<Theme> = {
  width: 32,
  height: 32,
  mr: 2,
  bgcolor: "grey.100",
  color: "text.primary",
  fontSize: "0.875rem",
  border: "1px solid",
  borderColor: "divider",
};

export const gridAppCardSx: SxProps<Theme> = {
  height: "100%",
  display: "flex",
  flexDirection: "column",
  transition: "all 0.2s ease-in-out",
  borderRadius: 2,
  "&:hover": {
    borderColor: "primary.main",
    boxShadow: "0 4px 20px 0 rgba(0,0,0,0.05)",
    transform: "translateY(-2px)",
  },
};

export const gridAppActionAreaSx: SxProps<Theme> = {
  p: 1.5,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
};

export const gridAppAvatarSx: SxProps<Theme> = {
  width: 48,
  height: 48,
  mb: 1,
  bgcolor: "grey.100",
  color: "text.primary",
  border: "1px solid",
  borderColor: "divider",
};

export const categoryContainerSx: SxProps<Theme> = {
  p: 2,
  width: "100%",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  bgcolor: "action.hover",
  borderRadius: 2,
  border: "1px solid",
  borderColor: "divider",
};

export const dragOverlayCategorySx: SxProps<Theme> = {
  opacity: 0.8,
  cursor: "grabbing",
  bgcolor: "background.paper",
  p: 2,
  borderRadius: 2,
  boxShadow: 10,
  border: "1px solid",
  borderColor: "primary.main",
  minWidth: 300,
};

export const dragOverlayAppSx: SxProps<Theme> = {
  width: 280,
  opacity: 0.8,
  borderRadius: 2,
  boxShadow: 10,
  cursor: "grabbing",
  display: "flex",
  alignItems: "center",
  p: 2,
  bgcolor: "background.paper",
};
