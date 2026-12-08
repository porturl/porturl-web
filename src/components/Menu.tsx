import { NavLink, useLocation } from "react-router";
import { useAuth } from "react-oidc-context";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from "@mui/material";
import { useApi } from "../api/ApiContext";
import { UserAvatar } from "./UserAvatar";
import { getUserDisplayName } from "../utils/userDisplay";

interface MyMenuProps {
  open: boolean;
  onNavigate?: () => void;
}

export const MyMenu = ({ open, onNavigate }: MyMenuProps) => {
  const auth = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const { userApi } = useApi();

  const { data: userRoles = [] } = useQuery({
    queryKey: ["users", "current", "roles"],
    queryFn: () => userApi.getCurrentUserRoles(),
    staleTime: 5 * 60 * 1000,
  });
  const isAdmin = userRoles.includes("ROLE_ADMIN");

  const { data: currentUser } = useQuery({
    queryKey: ["users", "current"],
    queryFn: () => userApi.getCurrentUser(),
    staleTime: 5 * 60 * 1000,
  });

  const oidcFallbackName =
    auth.user?.profile.name ||
    auth.user?.profile.preferred_username ||
    auth.user?.profile.email;
  const oidcFallbackAvatar = auth.user?.profile.picture;

  const isDashboardActive =
    location.pathname === "/" ||
    location.pathname.startsWith("/applications") ||
    location.pathname.startsWith("/categories");

  const navItems = [
    {
      to: "/",
      label: t("pages.applications"),
      icon: <DashboardIcon />,
      selected: isDashboardActive,
    },
    ...(isAdmin
      ? [
          {
            to: "/users",
            label: t("pages.users"),
            icon: <PeopleIcon />,
            selected: location.pathname.startsWith("/users"),
          },
        ]
      : []),
    {
      to: "/settings",
      label: t("pages.settings"),
      icon: <SettingsIcon />,
      selected: location.pathname.startsWith("/settings"),
    },
  ];

  const profileLabel =
    getUserDisplayName(currentUser) || oidcFallbackName || t("pages.profile");
  const isProfileActive = location.pathname.startsWith("/profile");

  const renderItem = (item: {
    to: string;
    label: string;
    icon: React.ReactNode;
    selected: boolean;
  }) => {
    const button = (
      <ListItemButton
        component={NavLink}
        to={item.to}
        selected={item.selected}
        onClick={onNavigate}
        sx={{
          minHeight: 42,
          justifyContent: open ? "initial" : "center",
          px: open ? 1.5 : 1,
          mx: 1,
          my: 0.25,
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: 0,
            mr: open ? 1.75 : "auto",
            justifyContent: "center",
            color: item.selected ? "primary.main" : "text.secondary",
          }}
        >
          {item.icon}
        </ListItemIcon>
        {open && (
          <ListItemText
            primary={item.label}
            primaryTypographyProps={{
              noWrap: true,
              fontWeight: item.selected ? 600 : 500,
              fontSize: "0.875rem",
            }}
          />
        )}
      </ListItemButton>
    );

    return (
      <ListItem key={item.to} disablePadding sx={{ display: "block" }}>
        {open ? (
          button
        ) : (
          <Tooltip title={item.label} placement="right">
            {button}
          </Tooltip>
        )}
      </ListItem>
    );
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        py: 1,
      }}
    >
      <List disablePadding>{navItems.map(renderItem)}</List>

      <Box sx={{ flexGrow: 1 }} />

      <List disablePadding>
        {renderItem({
          to: "/profile",
          label: profileLabel,
          selected: isProfileActive,
          icon: (
            <UserAvatar
              user={currentUser}
              size={24}
              fallbackName={oidcFallbackName}
              fallbackSrc={oidcFallbackAvatar}
            />
          ),
        })}
      </List>
    </Box>
  );
};
