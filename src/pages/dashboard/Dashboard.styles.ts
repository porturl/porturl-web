import { alpha, type SxProps, type Theme } from "@mui/material";

export const dashboardGridSx = (viewMode: "list" | "grid"): SxProps<Theme> => ({
  display: "grid",
  gridTemplateColumns:
    viewMode === "grid"
      ? {
          xs: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
          xl: "repeat(3, minmax(0, 1fr))",
        }
      : {
          xs: "1fr",
          lg: "repeat(2, minmax(0, 1fr))",
        },
  gap: 3,
  alignItems: "start",
});

export const listAppCardSx: SxProps<Theme> = {
  mb: 0.5,
  display: "flex",
  alignItems: "center",
  transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  borderRadius: 1.5,
  cursor: "pointer",
  width: "100%",
  textDecoration: "none",
  color: "inherit",
  "&:hover": {
    borderColor: "primary.main",
    boxShadow: "0 2px 8px 0 rgba(0,0,0,0.06)",
  },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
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
  transition: "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
  borderRadius: 2,
  "&:hover": {
    borderColor: "primary.main",
    boxShadow: "0 4px 20px 0 rgba(0,0,0,0.06)",
    transform: "translateY(-2px)",
  },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    "&:hover": { transform: "none" },
  },
};

export const gridAppActionAreaSx: SxProps<Theme> = {
  p: 1.5,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  userSelect: "none",
  WebkitUserSelect: "none",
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

export const categoryContainerSx = (
  isDragging: boolean,
  isDropOver: boolean,
): SxProps<Theme> => (theme) => ({
  p: 2,
  width: "100%",
  display: "flex",
  flexDirection: "column",
  borderRadius: 2.5,
  transition:
    "border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease",
  ...(isDragging
    ? {
        bgcolor: alpha(theme.palette.primary.main, 0.06),
        border: "2px dashed",
        borderColor: "primary.main",
        boxShadow: "none",
      }
    : isDropOver
      ? {
          bgcolor: alpha(theme.palette.primary.main, 0.08),
          border: "2px solid",
          borderColor: "primary.main",
          boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.18)}`,
        }
      : {
          bgcolor: "action.hover",
          border: "1px solid",
          borderColor: "divider",
        }),
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
  },
});

export const dragHandleSx: SxProps<Theme> = {
  mr: 1,
  cursor: "grab",
  touchAction: "none",
  WebkitUserSelect: "none",
  userSelect: "none",
  "&:active": {
    cursor: "grabbing",
  },
};

export const appDropPlaceholderSx: SxProps<Theme> = (theme) => ({
  borderRadius: 2,
  border: "2px dashed",
  borderColor: "primary.main",
  bgcolor: alpha(theme.palette.primary.main, 0.08),
  opacity: 0.75,
});

export const dragOverlayCategorySx: SxProps<Theme> = (theme) => ({
  cursor: "grabbing",
  bgcolor: "background.paper",
  p: 2,
  borderRadius: 2.5,
  boxShadow: theme.shadows[16],
  border: "2px solid",
  borderColor: "primary.main",
  minWidth: 280,
  maxWidth: 420,
  transform: "scale(1.02)",
  pointerEvents: "none",
  "@media (prefers-reduced-motion: reduce)": {
    transform: "none",
  },
});

export const dragOverlayAppSx: SxProps<Theme> = (theme) => ({
  width: 240,
  borderRadius: 2,
  boxShadow: theme.shadows[12],
  border: "2px solid",
  borderColor: "primary.main",
  cursor: "grabbing",
  display: "flex",
  alignItems: "center",
  p: 1.5,
  bgcolor: "background.paper",
  transform: "scale(1.03)",
  pointerEvents: "none",
  "@media (prefers-reduced-motion: reduce)": {
    transform: "none",
  },
});

export const visuallyHiddenSx: SxProps<Theme> = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};
