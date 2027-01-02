import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type TouchEvent,
} from "react";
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
  ListSubheader,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FolderCopyIcon from "@mui/icons-material/FolderCopy";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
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
  formatUrlHost,
  getAlternateUrls,
  getDefaultUrl,
} from "../../utils/applicationUrls";
import {
  appDropPlaceholderSx,
  getGridAppCardSx,
  getListAppCardSx,
  gridAppActionAreaSx,
} from "./Dashboard.styles";
import { toAppDragId } from "./types";

const isAppLinked = (app: Application): boolean =>
  Boolean(app.isLinked ?? (app.clientId && app.clientId.trim().length > 0));

const LONG_PRESS_DURATION_MS = 500;
const LONG_PRESS_MOVE_THRESHOLD_PX = 8;

const ListViewItem = ({
  app,
  defaultUrl,
  hasAlternateUrls,
  handleMenuOpen,
  handleUrlsMenuOpen,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onLinkClick,
  attributes,
  listeners,
  isDragging,
  translucent,
  isMenuOpen,
  isUrlsMenuOpen,
  linkedTooltip,
  otherUrlsTooltip,
}: {
  app: Application;
  defaultUrl: string;
  hasAlternateUrls: boolean;
  handleMenuOpen: (e: MouseEvent<HTMLElement>) => void;
  handleUrlsMenuOpen: (e: MouseEvent<HTMLElement>) => void;
  onTouchStart: (e: TouchEvent<HTMLElement>) => void;
  onTouchMove: (e: TouchEvent<HTMLElement>) => void;
  onTouchEnd: () => void;
  onLinkClick: (e: MouseEvent<HTMLElement>) => void;
  attributes: DraggableAttributes;
  listeners: SyntheticListenerMap | undefined;
  isDragging: boolean;
  translucent: boolean;
  isMenuOpen: boolean;
  isUrlsMenuOpen: boolean;
  linkedTooltip: string;
  otherUrlsTooltip: string;
}) => {
  const cardSx = getListAppCardSx(translucent);
  const linked = isAppLinked(app);
  return (
    <Card
      variant="outlined"
      {...attributes}
      {...listeners}
      component="a"
      href={defaultUrl}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      onClick={onLinkClick}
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
            {formatUrlHost(defaultUrl)}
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
        {hasAlternateUrls && (
          <Box
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.preventDefault()}
            onTouchStart={(e) => e.stopPropagation()}
            sx={{ flexShrink: 0 }}
          >
            <Tooltip title={otherUrlsTooltip}>
              <IconButton
                size="small"
                aria-label={otherUrlsTooltip}
                aria-haspopup="menu"
                aria-expanded={isUrlsMenuOpen}
                onClick={handleUrlsMenuOpen}
              >
                <KeyboardArrowDownIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}
        <Box
          className="app-menu-btn"
          data-open={isMenuOpen ? "true" : "false"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.preventDefault()}
          onTouchStart={(e) => e.stopPropagation()}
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
  const [urlsAnchorEl, setUrlsAnchorEl] = useState<null | HTMLElement>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const suppressNextClickRef = useRef(false);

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

  const defaultUrl = getDefaultUrl(app);
  const alternateUrls = getAlternateUrls(app);
  const hasAlternateUrls = alternateUrls.length > 0;

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    touchStartPosRef.current = null;
  };

  useEffect(() => {
    if (isDragging) {
      clearLongPressTimer();
    }
  }, [isDragging]);

  useEffect(() => () => clearLongPressTimer(), []);

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    if (!hasAlternateUrls || isDragging || e.touches.length !== 1) return;
    const target = e.currentTarget;
    const touch = e.touches[0];
    touchStartPosRef.current = { x: touch.clientX, y: touch.clientY };
    clearLongPressTimer();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTimerRef.current = null;
      suppressNextClickRef.current = true;
      setUrlsAnchorEl(target);
    }, LONG_PRESS_DURATION_MS);
  };

  const handleTouchMove = (e: TouchEvent<HTMLElement>) => {
    if (!touchStartPosRef.current || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = Math.abs(touch.clientX - touchStartPosRef.current.x);
    const dy = Math.abs(touch.clientY - touchStartPosRef.current.y);
    if (
      dx > LONG_PRESS_MOVE_THRESHOLD_PX ||
      dy > LONG_PRESS_MOVE_THRESHOLD_PX
    ) {
      clearLongPressTimer();
    }
  };

  const handleTouchEnd = () => {
    clearLongPressTimer();
  };

  const handleLinkClick = (e: MouseEvent<HTMLElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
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

  const handleUrlsMenuOpen = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    e.preventDefault();
    setUrlsAnchorEl(e.currentTarget);
  };

  const handleUrlsMenuClose = () => {
    setUrlsAnchorEl(null);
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
  const isUrlsMenuOpen = Boolean(urlsAnchorEl);
  const linked = isAppLinked(app);
  const linkedTooltip = t("custom.linked_to_keycloak");
  const otherUrlsTooltip = t("custom.other_urls");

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
              href={defaultUrl}
              target="_blank"
              rel="noopener noreferrer"
              draggable={false}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
              onClick={handleLinkClick}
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
                      <ShieldIcon
                        sx={{ fontSize: 13, color: "primary.main" }}
                      />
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
            {hasAlternateUrls && (
              <Tooltip title={otherUrlsTooltip}>
                <IconButton
                  size="small"
                  aria-label={otherUrlsTooltip}
                  aria-haspopup="menu"
                  aria-expanded={isUrlsMenuOpen}
                  onPointerDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={handleUrlsMenuOpen}
                  sx={{
                    position: "absolute",
                    top: 4,
                    left: 4,
                    opacity: isUrlsMenuOpen ? 1 : 0.72,
                    "&:hover": { opacity: 1 },
                  }}
                >
                  <KeyboardArrowDownIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <IconButton
              size="small"
              className="app-menu-btn"
              data-open={isMenuOpen ? "true" : "false"}
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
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
          defaultUrl={defaultUrl}
          hasAlternateUrls={hasAlternateUrls}
          handleMenuOpen={handleMenuOpen}
          handleUrlsMenuOpen={handleUrlsMenuOpen}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onLinkClick={handleLinkClick}
          attributes={attributes}
          listeners={dragListeners}
          isDragging={isDragging}
          translucent={translucentAppBackground}
          isMenuOpen={isMenuOpen}
          isUrlsMenuOpen={isUrlsMenuOpen}
          linkedTooltip={linkedTooltip}
          otherUrlsTooltip={otherUrlsTooltip}
        />
      )}
      {hasAlternateUrls && (
        <Menu
          anchorEl={urlsAnchorEl}
          open={isUrlsMenuOpen}
          onClose={handleUrlsMenuClose}
          onClick={(e) => e.stopPropagation()}
          slotProps={{
            list: {
              "aria-label": otherUrlsTooltip,
              dense: true,
            },
          }}
        >
          <ListSubheader
            disableSticky
            sx={{ lineHeight: "28px", fontSize: "0.75rem" }}
          >
            {otherUrlsTooltip}
          </ListSubheader>
          {alternateUrls.map((entry, idx) => {
            const host = formatUrlHost(entry.url);
            const primary = entry.label?.trim() || host;
            const secondary = entry.label?.trim()
              ? host
              : entry.url !== host
                ? entry.url
                : undefined;
            return (
              <MenuItem
                key={entry.id ?? `${entry.url}-${idx}`}
                component="a"
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleUrlsMenuClose}
              >
                <ListItemIcon>
                  <OpenInNewIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={primary}
                  secondary={secondary}
                  slotProps={{
                    secondary: {
                      noWrap: true,
                      sx: { maxWidth: 220 },
                    },
                  }}
                />
              </MenuItem>
            );
          })}
        </Menu>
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
