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

export const getListAppCardSx = (translucent: boolean): SxProps<Theme> => (theme) => ({
  mb: 0.5,
  display: "flex",
  alignItems: "center",
  transition:
    "border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease",
  borderRadius: 2,
  cursor: "pointer",
  width: "100%",
  textDecoration: "none",
  color: "inherit",
  "& .app-menu-btn": {
    opacity: 0,
    transition: "opacity 0.15s ease",
  },
  "&:hover .app-menu-btn, &:focus-within .app-menu-btn, & .app-menu-btn[data-open='true']":
    {
      opacity: 1,
    },
  "@media (hover: none)": {
    "& .app-menu-btn": {
      opacity: 1,
    },
  },
  ...(translucent
    ? {
        bgcolor: "transparent",
        borderColor: "transparent",
        boxShadow: "none",
        "&:hover": {
          bgcolor: alpha(theme.palette.primary.main, 0.08),
          borderColor: "transparent",
        },
      }
    : {
        bgcolor: theme.palette.surface.card,
        borderColor: theme.palette.surface.border,
        "&:hover": {
          borderColor: theme.palette.primary.main,
          boxShadow:
            theme.palette.mode === "dark"
              ? "0 4px 14px rgba(0, 0, 0, 0.35)"
              : "0 2px 10px rgba(15, 23, 42, 0.08)",
        },
      }),
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    "& .app-menu-btn": {
      transition: "none",
    },
  },
});

export const getListAppAvatarSx = (
  translucent: boolean,
  hasIcon: boolean,
): SxProps<Theme> => (theme) => ({
  width: 34,
  height: 34,
  mr: 2,
  fontSize: "0.875rem",
  borderRadius: 1.5,
  color: theme.palette.text.primary,
  ...(hasIcon
    ? {
        bgcolor: "transparent",
        border: "none",
        "& img": {
          objectFit: "contain",
        },
      }
    : translucent
      ? {
          bgcolor: alpha(theme.palette.primary.main, 0.14),
          color: theme.palette.primary.main,
          border: "none",
        }
      : {
          bgcolor: theme.palette.surface.iconBg,
          border: "1px solid",
          borderColor: theme.palette.surface.border,
        }),
});

export const getGridAppCardSx = (translucent: boolean): SxProps<Theme> => (theme) => ({
  height: "100%",
  display: "flex",
  flexDirection: "column",
  transition:
    "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease, background-color 0.2s ease",
  borderRadius: 2.5,
  "& .app-menu-btn": {
    opacity: 0,
    transition: "opacity 0.15s ease",
  },
  "&:hover .app-menu-btn, &:focus-within .app-menu-btn, & .app-menu-btn[data-open='true']":
    {
      opacity: 1,
    },
  "@media (hover: none)": {
    "& .app-menu-btn": {
      opacity: 1,
    },
  },
  ...(translucent
    ? {
        bgcolor: "transparent",
        borderColor: "transparent",
        boxShadow: "none",
        "&:hover": {
          bgcolor: alpha(theme.palette.primary.main, 0.08),
          borderColor: "transparent",
          transform: "translateY(-2px)",
        },
      }
    : {
        bgcolor: theme.palette.surface.card,
        borderColor: theme.palette.surface.border,
        "&:hover": {
          borderColor: theme.palette.primary.main,
          boxShadow:
            theme.palette.mode === "dark"
              ? "0 6px 20px rgba(0, 0, 0, 0.4)"
              : "0 4px 18px rgba(15, 23, 42, 0.08)",
          transform: "translateY(-2px)",
        },
      }),
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    "&:hover": { transform: "none" },
    "& .app-menu-btn": {
      transition: "none",
    },
  },
});

export const gridAppActionAreaSx: SxProps<Theme> = {
  p: 1.5,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  userSelect: "none",
  WebkitUserSelect: "none",
};

export const getGridAppAvatarSx = (
  translucent: boolean,
  hasIcon: boolean,
): SxProps<Theme> => (theme) => ({
  width: translucent ? 52 : 48,
  height: translucent ? 52 : 48,
  mb: 1,
  borderRadius: 2,
  color: theme.palette.text.primary,
  ...(hasIcon
    ? {
        bgcolor: "transparent",
        border: "none",
        "& img": {
          objectFit: "contain",
        },
      }
    : translucent
      ? {
          bgcolor: alpha(theme.palette.primary.main, 0.14),
          color: theme.palette.primary.main,
          border: "none",
        }
      : {
          bgcolor: theme.palette.surface.iconBg,
          border: "1px solid",
          borderColor: theme.palette.surface.border,
        }),
});

export const categoryContainerSx = (
  isDragging: boolean,
  isDropOver: boolean,
): SxProps<Theme> => (theme) => ({
  width: "100%",
  display: "flex",
  flexDirection: "column",
  borderRadius: 3,
  overflow: "hidden",
  transition:
    "border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease",
  ...(isDragging
    ? {
        bgcolor: alpha(theme.palette.primary.main, 0.08),
        border: "2px dashed",
        borderColor: "primary.main",
        boxShadow: "none",
      }
    : isDropOver
      ? {
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          border: "2px solid",
          borderColor: "primary.main",
          boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.2)}`,
        }
      : {
          bgcolor: theme.palette.surface.category,
          border: "1px solid",
          borderColor: theme.palette.surface.border,
        }),
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
  },
});

export const categoryHeaderSx: SxProps<Theme> = (theme) => ({
  display: "flex",
  alignItems: "center",
  gap: 0.5,
  px: 2,
  py: 1.25,
  bgcolor: theme.palette.surface.primaryContainer,
  color: theme.palette.surface.onPrimaryContainer,
  borderBottom: "1px solid",
  borderColor: alpha(theme.palette.surface.onPrimaryContainer, 0.12),
});

export const dragHandleSx: SxProps<Theme> = (theme) => ({
  mr: 0.5,
  cursor: "grab",
  touchAction: "none",
  WebkitUserSelect: "none",
  userSelect: "none",
  color: alpha(theme.palette.surface.onPrimaryContainer, 0.72),
  "&:active": {
    cursor: "grabbing",
  },
});

export const appDropPlaceholderSx: SxProps<Theme> = (theme) => ({
  borderRadius: 2.5,
  border: "2px dashed",
  borderColor: "primary.main",
  bgcolor: alpha(theme.palette.primary.main, 0.08),
  opacity: 0.75,
});

export const dragOverlayCategorySx: SxProps<Theme> = (theme) => ({
  cursor: "grabbing",
  bgcolor: theme.palette.surface.category,
  borderRadius: 3,
  overflow: "hidden",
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
  borderRadius: 2.5,
  boxShadow: theme.shadows[12],
  border: "2px solid",
  borderColor: "primary.main",
  cursor: "grabbing",
  display: "flex",
  alignItems: "center",
  p: 1.5,
  bgcolor: theme.palette.surface.card,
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
