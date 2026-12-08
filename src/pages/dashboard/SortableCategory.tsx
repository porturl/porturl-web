import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  alpha,
  Box,
  Chip,
  CircularProgress,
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
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import SortByAlphaIcon from "@mui/icons-material/SortByAlpha";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import {
  rectSortingStrategy,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useNotify } from "../../components/NotificationContext";
import { useApi } from "../../api/ApiContext";
import type {
  Application,
  CategoryApplicationSortModeEnum,
} from "../../api/client";
import {
  categoryContainerSx,
  categoryHeaderSx,
  dragHandleSx,
  MASONRY_GAP,
  MASONRY_ROW_HEIGHT,
} from "./Dashboard.styles";
import { SortableApplication } from "./SortableApplication";
import {
  toAppDragId,
  toCategoryDragId,
  type CategoryWithApps,
} from "./types";

export const SortableCategory = ({
  category,
  onEditClick,
  refetch,
  viewMode,
  isAdmin,
  isDragDisabled,
  isDropOver,
  onManageAppCategories,
  onToggleSortMode,
}: {
  category: CategoryWithApps;
  onEditClick: (id: number) => void;
  refetch: () => void;
  viewMode: "list" | "grid";
  isAdmin: boolean;
  isDragDisabled: boolean;
  isDropOver: boolean;
  onManageAppCategories: (app: Application) => void;
  onToggleSortMode: (
    categoryId: number,
    nextMode: CategoryApplicationSortModeEnum,
  ) => void;
}) => {
  const notify = useNotify();
  const { t } = useTranslation();
  const { categoryApi } = useApi();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [rowSpan, setRowSpan] = useState<number | undefined>(undefined);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const updateSpan = () => {
      const height = el.getBoundingClientRect().height;
      const nextSpan = Math.max(
        1,
        Math.ceil((height + MASONRY_GAP) / MASONRY_ROW_HEIGHT),
      );
      setRowSpan((prev) => (prev === nextSpan ? prev : nextSpan));
    };

    const observer = new ResizeObserver(updateSpan);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoryApi.deleteCategory({ id }),
    onSuccess: () => {
      notify(t("custom.category_deleted"), { type: "info" });
      refetch();
    },
    onError: (error: Error) => {
      notify(`Error: ${error.message}`, { type: "error" });
    },
  });

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: toCategoryDragId(category.id),
    disabled: isDragDisabled,
    data: {
      type: "category",
      category,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    gridRowEnd: rowSpan ? `span ${rowSpan}` : undefined,
  };

  const canModifyCategory = Boolean(category.isPersonal) || isAdmin;
  const isAlphabetical = category.applicationSortMode === "ALPHABETICAL";

  const handleMenuOpen = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = (e?: MouseEvent) => {
    if (e) e.stopPropagation();
    setAnchorEl(null);
  };

  const handleToggleSort = (e: MouseEvent) => {
    e.stopPropagation();
    handleMenuClose();
    onToggleSortMode(
      category.id,
      isAlphabetical ? "CUSTOM" : "ALPHABETICAL",
    );
  };

  const handleEdit = (e: MouseEvent) => {
    e.stopPropagation();
    handleMenuClose();
    onEditClick(category.id);
  };

  const handleDelete = (e: MouseEvent) => {
    e.stopPropagation();
    handleMenuClose();
    if (window.confirm(t("custom.delete_category_confirm"))) {
      deleteMutation.mutate(category.id);
    }
  };

  return (
    <Box ref={setNodeRef} style={style} sx={{ minWidth: 0 }}>
      <Box ref={contentRef} sx={categoryContainerSx(isDragging, isDropOver)}>
        <Box
          sx={{
            opacity: isDragging ? 0.18 : 1,
            transition: "opacity 0.15s ease",
            "@media (prefers-reduced-motion: reduce)": {
              transition: "none",
            },
          }}
        >
          <Box sx={categoryHeaderSx}>
            {!isDragDisabled && (
              <Tooltip title={t("custom.drag_category", { name: category.name })}>
                <IconButton
                  size="small"
                  aria-label={t("custom.drag_category", { name: category.name })}
                  {...attributes}
                  {...listeners}
                  sx={dragHandleSx}
                >
                  <DragIndicatorIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  variant="h6"
                  noWrap
                  sx={(theme) => ({
                    fontWeight: 600,
                    color: theme.palette.surface.onPrimaryContainer,
                    cursor: "default",
                    fontSize: "1.05rem",
                  })}
                >
                  {category.name}
                </Typography>
                {category.isPersonal && (
                  <Chip
                    label={t("custom.personal_category")}
                    size="small"
                    sx={(theme) => ({
                      height: 20,
                      borderRadius: "6px",
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      bgcolor: alpha(
                        theme.palette.surface.onPrimaryContainer,
                        0.12,
                      ),
                      color: theme.palette.surface.onPrimaryContainer,
                      border: "1px solid",
                      borderColor: alpha(
                        theme.palette.surface.onPrimaryContainer,
                        0.22,
                      ),
                    })}
                  />
                )}
              </Box>
              {category.description && (
                <Typography
                  variant="caption"
                  sx={(theme) => ({
                    display: "block",
                    color: alpha(
                      theme.palette.surface.onPrimaryContainer,
                      0.78,
                    ),
                  })}
                  noWrap
                >
                  {category.description}
                </Typography>
              )}
            </Box>
            <IconButton
              size="small"
              onClick={handleMenuOpen}
              sx={(theme) => ({
                ml: "auto",
                flexShrink: 0,
                color: theme.palette.surface.onPrimaryContainer,
              })}
            >
              <MoreVertIcon fontSize="inherit" />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => handleMenuClose()}
            >
              <MenuItem onClick={handleToggleSort}>
                <ListItemIcon>
                  {isAlphabetical ? (
                    <SwapVertIcon fontSize="small" />
                  ) : (
                    <SortByAlphaIcon fontSize="small" />
                  )}
                </ListItemIcon>
                <ListItemText>
                  {isAlphabetical
                    ? t("custom.sort_custom")
                    : t("custom.sort_alphabetical")}
                </ListItemText>
              </MenuItem>
              {canModifyCategory && (
                <MenuItem onClick={handleEdit}>
                  <ListItemIcon>
                    <EditIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>{t("custom.edit")}</ListItemText>
                </MenuItem>
              )}
              {canModifyCategory && (
                <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
                  <ListItemIcon>
                    <DeleteIcon fontSize="small" color="error" />
                  </ListItemIcon>
                  <ListItemText>{t("custom.delete")}</ListItemText>
                </MenuItem>
              )}
            </Menu>
          </Box>
          <Box sx={{ p: 2 }}>
          {category.isLoadingApps ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                p: 4,
                width: "100%",
              }}
            >
              <CircularProgress size={24} />
            </Box>
          ) : (
            <SortableContext
              items={category.applications.map((app) =>
                toAppDragId(category.id, app.id ?? -1),
              )}
              strategy={
                viewMode === "grid"
                  ? rectSortingStrategy
                  : verticalListSortingStrategy
              }
            >
              {category.applications.length === 0 ? (
                <Box
                  sx={{
                    py: 3,
                    px: 2,
                    textAlign: "center",
                    borderRadius: "10px",
                    border: "1px dashed",
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {t("custom.empty_category_drop_hint")}
                  </Typography>
                </Box>
              ) : (
                <Grid
                  container
                  spacing={viewMode === "grid" ? 1.5 : 1}
                  direction={viewMode === "grid" ? "row" : "column"}
                >
                  {category.applications.map((app) => (
                    <SortableApplication
                      key={toAppDragId(category.id, app.id ?? -1)}
                      app={app}
                      categoryId={category.id}
                      refetch={refetch}
                      viewMode={viewMode}
                      isAdmin={isAdmin}
                      isDragDisabled={isDragDisabled}
                      onManageCategories={onManageAppCategories}
                    />
                  ))}
                </Grid>
              )}
            </SortableContext>
          )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
