import { createTheme } from "@mui/material";

export const theme = createTheme({
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          overflowY: "scroll",
        },
        ".MuiModal-root[aria-hidden='true']": {
          display: "none !important",
          pointerEvents: "none !important",
        },
      },
    },
  },
});
