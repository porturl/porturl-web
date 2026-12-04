import { useState, type MouseEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Box,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import {
  rectSortingStrategy,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useNotify } from "../../components/NotificationContext";
import { useApi } from "../../api/ApiContext";
import { categoryContainerSx } from "./Dashboard.styles";
import { SortableApplication } from "./SortableApplication";
import type { CategoryWithApps } from "./types";

export const SortableCategory = ({
  category,
  onEditClick,
  refetch,
  viewMode,
}: {
  category: CategoryWithApps;
  onEditClick: (id: number) => void;
  refetch: () => void;
  viewMode: "list" | "grid";
}) => {
  const notify = useNotify();
  const { t } = useTranslation();
  const { categoryApi } = useApi();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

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
    id: `cat-${category.id}`,
    data: {
      type: "category",
      category,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    height: "100%",
  };

  const handleMenuOpen = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = (e?: MouseEvent) => {
    if (e) e.stopPropagation();
    setAnchorEl(null);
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
    <Grid
      size={{
        xs: 12,
        sm: 12,
        md: viewMode === "grid" ? 12 : 6,
        lg: 6,
        xl: viewMode === "grid" ? 4 : 6,
      }}
      ref={setNodeRef}
      style={style}
    >
      <Box sx={categoryContainerSx}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
          <IconButton
            size="small"
            {...attributes}
            {...listeners}
            sx={{ mr: 1, cursor: "grab" }}
          >
            <DragIndicatorIcon fontSize="small" />
          </IconButton>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              cursor: "default",
              fontSize: "1.1rem",
            }}
          >
            {category.name}
          </Typography>
          <IconButton size="small" onClick={handleMenuOpen} sx={{ ml: "auto" }}>
            <MoreVertIcon fontSize="inherit" />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => handleMenuClose()}
          >
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <EditIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>{t("custom.edit")}</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              <ListItemText>{t("custom.delete")}</ListItemText>
            </MenuItem>
          </Menu>
        </Box>
        <Divider sx={{ mb: 2 }} />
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
            items={category.applications.map((app) => `app-${app.id}`)}
            strategy={
              viewMode === "grid"
                ? rectSortingStrategy
                : verticalListSortingStrategy
            }
          >
            <Grid
              container
              spacing={viewMode === "grid" ? 2 : 1}
              direction={viewMode === "grid" ? "row" : "column"}
            >
              {category.applications.map((app) => (
                <SortableApplication
                  key={app.id}
                  app={app}
                  categoryId={category.id}
                  refetch={refetch}
                  viewMode={viewMode}
                />
              ))}
            </Grid>
          </SortableContext>
        )}
      </Box>
    </Grid>
  );
};
