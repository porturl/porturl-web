import type { SxProps, Theme } from "@mui/material";

export const DRAWER_WIDTH = 240;
export const DRAWER_CLOSED_WIDTH = 56;
export const APP_BAR_HEIGHT = 48;

export const layoutRootSx: SxProps<Theme> = {
  display: "flex",
  minHeight: "100vh",
  minWidth: 0,
};

export const appBarSx: SxProps<Theme> = {
  zIndex: (theme) => theme.zIndex.drawer + 1,
};

export const toolbarSx: SxProps<Theme> = {
  minHeight: `${APP_BAR_HEIGHT}px !important`,
  height: APP_BAR_HEIGHT,
  px: 2,
  gap: 1.5,
};

export const appBarActionsSx: SxProps<Theme> = {
  display: "flex",
  alignItems: "center",
  gap: { xs: 1, sm: 2 },
  justifyContent: "flex-end",
  flexGrow: 1,
  minWidth: 0,
};

export const searchFieldSx: SxProps<Theme> = {
  backgroundColor: "rgba(255, 255, 255, 0.15)",
  borderRadius: 1,
  width: { xs: "100%", sm: 300, md: 400 },
  flexShrink: 0,
  "& .MuiInputBase-root": {
    color: "white",
    height: 32,
    fontSize: "0.875rem",
    paddingLeft: "8px",
  },
  "& .MuiOutlinedInput-notchedOutline": {
    border: "none",
  },
  "& .MuiInputBase-input": {
    padding: "0 8px",
    height: "100%",
    "&::placeholder": {
      color: "rgba(255, 255, 255, 0.7)",
      opacity: 1,
    },
  },
};

export const mobileDrawerSx: SxProps<Theme> = {
  "& .MuiDrawer-paper": {
    width: DRAWER_WIDTH,
    boxSizing: "border-box",
    backgroundColor: "#f5f5f5",
    pt: `${APP_BAR_HEIGHT}px`,
  },
};

export const getDesktopDrawerSx = (drawerWidth: number): SxProps<Theme> => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  transition: (theme) =>
    theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  "& .MuiDrawer-paper": {
    width: drawerWidth,
    boxSizing: "border-box",
    backgroundColor: "#f5f5f5",
    overflowX: "hidden",
    pt: `${APP_BAR_HEIGHT}px`,
    transition: (theme) =>
      theme.transitions.create("width", {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
  },
});

export const mainContentSx: SxProps<Theme> = {
  flexGrow: 1,
  minWidth: 0,
  mt: `${APP_BAR_HEIGHT}px`,
};
