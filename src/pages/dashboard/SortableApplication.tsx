import { useState, type MouseEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import {
  Box,
  Card,
  CardActionArea,
  Grid,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FolderCopyIcon from "@mui/icons-material/FolderCopy";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ShieldIcon from "@mui/icons-material/Shield";
import type { DraggableAttributes } from "@dnd-kit/core";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useNotify } from "../../components/NotificationContext";
import { AppAvatar } from "../../components/AppAvatar";
import { useApi } from "../../api/ApiContext";
import type { Application } from "../../api/client";
import { useAppTheme } from "../../theme";
import {
  appDropPlaceholderSx,
  getGridAppCardSx,
  getListAppCardSx,
  gridAppActionAreaSx,
} from "./Dashboard.styles";
import { toAppDragId } from "./types";

const getHostname = (rawUrl?: string): string => {
  if (!rawUrl) return "";
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return rawUrl;
  }
};

const isAppLinked = (app: Application): boolean =>
  Boolean(app.isLinked ?? (app.clientId && app.clientId.trim().length > 0));

const ListViewItem = ({
  app,
  handleMenuOpen,
  attributes,
  listeners,
  isDragging,
  translucent,
  isMenuOpen,
  linkedTooltip,
}: {
  app: Application;
  handleMenuOpen: (e: MouseEvent<HTMLElement>) => void;
  attributes: DraggableAttributes;
  listeners: SyntheticListenerMap | undefined;
  isDragging: boolean;
  translucent: boolean;
  isMenuOpen: boolean;
  linkedTooltip: string;
}) => {
  const cardSx = getListAppCardSx(translucent);
  const linked = isAppLinked(app);
  return (
    <Card
      variant="outlined"
      {...attributes}
      {...listeners}
      component="a"
      href={app.url}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      sx={isDragging ? [cardSx, appDropPlaceholderSx] : cardSx}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          p: 1,
          width: "100%",
          opacity: isDragging ? 0.25 : 1,
        }}
      >
        <AppAvatar
          name={app.name}
          iconUrl={app.iconUrl}
          size={34}
          sx={{ mr: 2 }}
        />
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, flexShrink: 1, minWidth: 0 }}
            noWrap
          >
            {app.name}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ opacity: 0.7, flexShrink: 2, minWidth: 0 }}
          >
            {getHostname(app.url)}
          </Typography>
        </Box>
        {linked && (
          <Tooltip title={linkedTooltip}>
            <ShieldIcon
              sx={{
                fontSize: 18,
                color: "primary.main",
                flexShrink: 0,
                mr: 0.5,
              }}
            />
          </Tooltip>
        )}
        <Box
          className="app-menu-btn"
          data-open={isMenuOpen ? "true" : "false"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.preventDefault()}
        >
          <IconButton size="small" onClick={handleMenuOpen}>
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    </Card>
  );
};

export const SortableApplication = ({
  app,
  categoryId,
  refetch,
  viewMode,
  isAdmin,
  isDragDisabled,
  onManageCategories,
}: {
  app: Application;
  categoryId: number;
  refetch: () => void;
  viewMode: "list" | "grid";
  isAdmin: boolean;
  isDragDisabled: boolean;
  onManageCategories: (app: Application) => void;
}) => {
  const navigate = useNavigate();
  const notify = useNotify();
  const { t } = useTranslation();
  const { applicationApi } = useApi();
  const { translucentAppBackground } = useAppTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => applicationApi.deleteApplication({ id }),
    onSuccess: () => {
      notify(t("custom.application_deleted"), { type: "info" });
      refetch();
    },
    onError: (error: Error) => {
      notify(`Error: ${error.message}`, { type: "error" });
    },
  });

  const sortableId = toAppDragId(categoryId, app.id ?? -1);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sortableId,
    disabled: isDragDisabled,
    data: {
      type: "application",
      app,
      categoryId,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const handleMenuOpen = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    e.preventDefault();
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = (e?: MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setAnchorEl(null);
  };

  const handleManageCategories = (e: MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    handleMenuClose();
    onManageCategories(app);
  };

  const handleEdit = (e: MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    handleMenuClose();
    if (app.id !== undefined) {
      navigate(`/applications/${app.id}`);
    }
  };

  const handleDelete = (e: MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    handleMenuClose();
    if (
      app.id !== undefined &&
      window.confirm(t("custom.delete_application_confirm"))
    ) {
      deleteMutation.mutate(app.id);
    }
  };

  const dragListeners = isDragDisabled ? undefined : listeners;
  const gridCardSx = getGridAppCardSx(translucentAppBackground);
  const isMenuOpen = Boolean(anchorEl);
  const linked = isAppLinked(app);
  const linkedTooltip = t("custom.linked_to_keycloak");

  return (
    <Grid
      size={{
        xs: viewMode === "grid" ? 6 : 12,
        sm: viewMode === "grid" ? 4 : 12,
        md: viewMode === "grid" ? 4 : 12,
        lg: viewMode === "grid" ? 4 : 12,
        xl: viewMode === "grid" ? 4 : 12,
      }}
      ref={setNodeRef}
      style={style}
    >
      {viewMode === "grid" ? (
        <Card
          variant="outlined"
          sx={isDragging ? [gridCardSx, appDropPlaceholderSx] : gridCardSx}
        >
          <Box sx={{ position: "relative", opacity: isDragging ? 0.2 : 1 }}>
            <CardActionArea
              {...attributes}
              {...dragListeners}
              component="a"
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              sx={gridAppActionAreaSx}
            >
              <Box sx={{ position: "relative", display: "inline-flex", mb: 1 }}>
                <AppAvatar
                  name={app.name}
                  iconUrl={app.iconUrl}
                  size={translucentAppBackground ? 52 : 48}
                />
                {linked && (
                  <Tooltip title={linkedTooltip}>
                    <Box
                      sx={(theme) => ({
                        position: "absolute",
                        bottom: -4,
                        right: -4,
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        bgcolor: translucentAppBackground
                          ? theme.palette.surface.category
                          : theme.palette.surface.card,
                        border: "1px solid",
                        borderColor: theme.palette.surface.border,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      })}
                    >
                      <ShieldIcon sx={{ fontSize: 13, color: "primary.main" }} />
                    </Box>
                  </Tooltip>
                )}
              </Box>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, lineHeight: 1.2, width: "100%" }}
                noWrap
              >
                {app.name}
              </Typography>
            </CardActionArea>
            <IconButton
              size="small"
              className="app-menu-btn"
              data-open={isMenuOpen ? "true" : "false"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleMenuOpen}
              sx={{ position: "absolute", top: 4, right: 4 }}
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
          </Box>
        </Card>
      ) : (
        <ListViewItem
          app={app}
          handleMenuOpen={handleMenuOpen}
          attributes={attributes}
          listeners={dragListeners}
          isDragging={isDragging}
          translucent={translucentAppBackground}
          isMenuOpen={isMenuOpen}
          linkedTooltip={linkedTooltip}
        />
      )}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleMenuClose()}
        onClick={(e) => e.stopPropagation()}
      >
        <MenuItem onClick={handleManageCategories}>
          <ListItemIcon>
            <FolderCopyIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t("custom.manage_categories")}</ListItemText>
        </MenuItem>
        {isAdmin && (
          <MenuItem onClick={handleEdit}>
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t("custom.edit")}</ListItemText>
          </MenuItem>
        )}
        {isAdmin && (
          <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText>{t("custom.delete")}</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </Grid>
  );
};
