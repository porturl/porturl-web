import { useState } from "react";
import { Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import RefreshIcon from "@mui/icons-material/Refresh";
import ViewListIcon from "@mui/icons-material/ViewList";
import GridViewIcon from "@mui/icons-material/GridView";
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  InputAdornment,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  type Theme,
} from "@mui/material";
import { MyMenu } from "./Menu";
import { HeaderProvider, useHeader } from "./HeaderContext";
import {
  DRAWER_CLOSED_WIDTH,
  DRAWER_WIDTH,
  appBarActionsSx,
  appBarSx,
  getDesktopDrawerSx,
  layoutRootSx,
  mainContentSx,
  mobileDrawerSx,
  searchFieldSx,
  toolbarSx,
} from "./Layout.styles";

const LayoutContent = () => {
  const { t } = useTranslation();
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down("md"),
  );
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const {
    title,
    actions,
    searchQuery,
    setSearchQuery,
    showSearch,
    onRefresh,
    viewMode,
    onToggleViewMode,
  } = useHeader();

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen((prev) => !prev);
    } else {
      setDesktopOpen((prev) => !prev);
    }
  };

  const drawerWidth = desktopOpen ? DRAWER_WIDTH : DRAWER_CLOSED_WIDTH;

  return (
    <Box sx={layoutRootSx}>
      <AppBar position="fixed" sx={appBarSx}>
        <Toolbar sx={toolbarSx}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            aria-label="toggle navigation"
            size="small"
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{
              fontSize: "1.05rem",
              fontWeight: 500,
              display: { xs: showSearch ? "none" : "block", sm: "block" },
            }}
          >
            {title || "PortURL"}
          </Typography>

          <Box sx={appBarActionsSx}>
            {showSearch && (
              <TextField
                size="small"
                variant="outlined"
                placeholder={`${t("action.search")}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={searchFieldSx}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start" sx={{ mt: 0 }}>
                        <SearchIcon
                          sx={{ color: "text.secondary", fontSize: 18 }}
                        />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <IconButton
                            size="small"
                            onClick={() => setSearchQuery("")}
                            sx={{
                              color: "text.secondary",
                              p: 0.25,
                              visibility: searchQuery ? "visible" : "hidden",
                              pointerEvents: searchQuery ? "auto" : "none",
                            }}
                          >
                            <ClearIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                          {onRefresh && (
                            <Tooltip title={t("action.refresh")}>
                              <IconButton
                                size="small"
                                onClick={onRefresh}
                                sx={{ color: "text.secondary", p: 0.25 }}
                              >
                                <RefreshIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          {onToggleViewMode && (
                            <Tooltip
                              title={
                                viewMode === "list"
                                  ? t("action.show_grid")
                                  : t("action.show_list")
                              }
                            >
                              <IconButton
                                size="small"
                                onClick={onToggleViewMode}
                                sx={{ color: "text.secondary", p: 0.25 }}
                              >
                                {viewMode === "list" ? (
                                  <GridViewIcon sx={{ fontSize: 16 }} />
                                ) : (
                                  <ViewListIcon sx={{ fontSize: 16 }} />
                                )}
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            )}
            <Box
              sx={{
                display: "flex",
                gap: 1,
                alignItems: "center",
                flexShrink: 0,
              }}
            >
              {actions}
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={mobileDrawerSx}
        >
          <MyMenu open={true} onNavigate={() => setMobileOpen(false)} />
        </Drawer>
      ) : (
        <Drawer variant="permanent" sx={getDesktopDrawerSx(drawerWidth)}>
          <MyMenu open={desktopOpen} />
        </Drawer>
      )}

      <Box component="main" sx={mainContentSx}>
        <Outlet />
      </Box>
    </Box>
  );
};

export const Layout = () => (
  <HeaderProvider>
    <LayoutContent />
  </HeaderProvider>
);
