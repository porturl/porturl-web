import { alpha, createTheme, type Theme } from "@mui/material";
import type { ResolvedThemeMode, ThemeTokens } from "./palettes";

export interface SurfacePalette {
  canvas: string;
  category: string;
  card: string;
  elevated: string;
  iconBg: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  border: string;
  borderStrong: string;
}

declare module "@mui/material/styles" {
  interface Palette {
    surface: SurfacePalette;
  }
  interface PaletteOptions {
    surface?: SurfacePalette;
  }
}

export function createAppTheme(
  tokens: ThemeTokens,
  mode: ResolvedThemeMode,
): Theme {
  const isDark = mode === "dark";
  const scrollbarThumb = isDark
    ? alpha(tokens.textSecondary, 0.45)
    : alpha(tokens.textSecondary, 0.35);
  const scrollbarTrack = tokens.canvas;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: tokens.primary,
        contrastText: tokens.onPrimary,
      },
      secondary: {
        main: tokens.secondary,
        contrastText: tokens.onSecondary,
      },
      error: { main: tokens.error },
      warning: { main: tokens.warning },
      success: { main: tokens.success },
      info: { main: tokens.info },
      background: {
        default: tokens.canvas,
        paper: tokens.card,
      },
      divider: tokens.border,
      text: {
        primary: tokens.textPrimary,
        secondary: tokens.textSecondary,
      },
      surface: {
        canvas: tokens.canvas,
        category: tokens.category,
        card: tokens.card,
        elevated: tokens.elevated,
        iconBg: tokens.iconBg,
        primaryContainer: tokens.primaryContainer,
        onPrimaryContainer: tokens.onPrimaryContainer,
        secondaryContainer: tokens.secondaryContainer,
        onSecondaryContainer: tokens.onSecondaryContainer,
        border: tokens.border,
        borderStrong: tokens.borderStrong,
      },
    },
    shape: {
      borderRadius: 10,
    },
    typography: {
      fontFamily:
        '"Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: {
        textTransform: "none",
        fontWeight: 500,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ":root": {
            colorScheme: "light dark",
            accentColor: tokens.primary,
            "--scrollbar-thumb": scrollbarThumb,
            "--scrollbar-track": scrollbarTrack,
            scrollbarColor: "var(--scrollbar-thumb) var(--scrollbar-track)",
            "&:has(> head > meta[name='color-scheme'][content='dark'])": {
              colorScheme: "dark",
            },
            "&:has(> head > meta[name='color-scheme'][content='light'])": {
              colorScheme: "light",
            },
          },
          "@supports not (scrollbar-color: auto)": {
            html: {
              scrollbarWidth: "auto",
            },
            "html::-webkit-scrollbar": {
              width: "10px",
              height: "10px",
            },
            "html::-webkit-scrollbar-thumb": {
              background: "var(--scrollbar-thumb)",
              borderRadius: "5px",
            },
            "html::-webkit-scrollbar-track": {
              background: "var(--scrollbar-track)",
            },
          },
          html: {
            scrollbarGutter: "stable",
          },
          body: {
            backgroundColor: tokens.canvas,
            color: tokens.textPrimary,
          },
          ".MuiModal-root[aria-hidden='true']": {
            display: "none !important",
            pointerEvents: "none !important",
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
          color: "default",
        },
        styleOverrides: {
          root: {
            backgroundColor: tokens.category,
            color: tokens.textPrimary,
            borderBottom: `1px solid ${tokens.border}`,
            backgroundImage: "none",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: tokens.category,
            color: tokens.textPrimary,
            borderRight: `1px solid ${tokens.border}`,
            backgroundImage: "none",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiCard: {
        defaultProps: {
          variant: "outlined",
        },
        styleOverrides: {
          root: {
            backgroundColor: tokens.card,
            borderColor: tokens.border,
            borderRadius: 16,
            backgroundImage: "none",
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: tokens.card,
            border: `1px solid ${tokens.border}`,
            borderRadius: 16,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: tokens.card,
            border: `1px solid ${tokens.border}`,
            borderRadius: 12,
            boxShadow: isDark
              ? "0 10px 30px rgba(0, 0, 0, 0.45)"
              : "0 10px 30px rgba(15, 23, 42, 0.12)",
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            "&.Mui-selected": {
              backgroundColor: tokens.primaryContainer,
              color: tokens.onPrimaryContainer,
              "&:hover": {
                backgroundColor: alpha(
                  tokens.primary,
                  isDark ? 0.28 : 0.18,
                ),
              },
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: tokens.border,
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: tokens.borderStrong,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          outlined: {
            borderColor: tokens.border,
          },
        },
      },
      MuiSpeedDial: {
        styleOverrides: {
          fab: {
            backgroundColor: tokens.primary,
            color: tokens.onPrimary,
            "&:hover": {
              backgroundColor: alpha(tokens.primary, 0.88),
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            backgroundColor: tokens.category,
            fontWeight: 600,
          },
        },
      },
    },
  });
}
