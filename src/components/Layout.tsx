import { useEffect, useState } from "react";
import { Link, Outlet } from "react-router";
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
import { BrandLogo } from "./BrandLogo";
import { useBranding } from "./BrandingContext";
import { HeaderProvider, useHeader } from "./HeaderContext";
import {
  DRAWER_CLOSED_WIDTH,
  DRAWER_WIDTH,
  appBarActionsSx,
  appBarCenterTitleSx,
  appBarLeftSx,
  appBarSx,
  brandLinkSx,
  getDesktopDrawerSx,
  layoutRootSx,
  mainContentSx,
  mobileDrawerSx,
  searchFieldSx,
  toolbarSx,
} from "./Layout.styles";

const LayoutContent = () => {
  const { t } = useTranslation();
  const { branding } = useBranding();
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

  useEffect(() => {
    const brandName = branding.name || "porturl";
    document.title = title ? `${title} · ${brandName}` : brandName;
  }, [title, branding.name]);

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen((prev) => !prev);
    } else {
      setDesktopOpen((prev) => !prev);
    }
  };

  const drawerWidth = desktopOpen ? DRAWER_WIDTH : DRAWER_CLOSED_WIDTH;
  const brandName = branding.name || "porturl";

  return (
    <Box sx={layoutRootSx}>
      <AppBar position="fixed" sx={appBarSx}>
        <Toolbar sx={toolbarSx}>
          <Box sx={appBarLeftSx}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              aria-label="toggle navigation"
              size="small"
            >
              <MenuIcon />
            </IconButton>

            <Box
              component={Link}
              to="/"
              aria-label={brandName}
              sx={brandLinkSx}
            >
              <BrandLogo logoUrl={branding.logoUrl} size={26} />
              <Typography
                component="span"
                noWrap
                sx={{
                  fontSize: "1rem",
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  display: {
                    xs: showSearch ? "none" : "inline-block",
                    sm: "inline-block",
                  },
                }}
              >
                {brandName}
              </Typography>
            </Box>
          </Box>

          <Typography
            variant="h6"
            noWrap
            component="h1"
            sx={[
              appBarCenterTitleSx,
              {
                display: {
                  xs: showSearch ? "none" : "block",
                  md: "block",
                },
              },
            ]}
          >
            {title}
          </Typography>

          <Box
            sx={[
              appBarActionsSx,
              showSearch ? { gridColumn: { xs: "2 / 4", md: "3 / 4" } } : {},
            ]}
          >
            {showSearch && (
              <Box
                component="search"
                sx={{
                  display: "flex",
                  flexGrow: { xs: 1, md: 0 },
                  minWidth: 0,
                  maxWidth: "100%",
                }}
              >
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
              </Box>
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
