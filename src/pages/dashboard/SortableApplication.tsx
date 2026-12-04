import { useState, type MouseEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import {
  Avatar,
  Box,
  Card,
  CardActionArea,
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
import type { DraggableAttributes } from "@dnd-kit/core";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useNotify } from "../../components/NotificationContext";
import { useApi } from "../../api/ApiContext";
import type { Application } from "../../api/client";
import {
  gridAppActionAreaSx,
  gridAppAvatarSx,
  gridAppCardSx,
  listAppAvatarSx,
  listAppCardSx,
} from "./Dashboard.styles";

const ListViewItem = ({
  app,
  handleMenuOpen,
  attributes,
  listeners,
}: {
  app: Application;
  handleMenuOpen: (e: MouseEvent<HTMLElement>) => void;
  attributes: DraggableAttributes;
  listeners: SyntheticListenerMap | undefined;
}) => (
  <Card
    variant="outlined"
    {...attributes}
    {...listeners}
    component="a"
    href={app.url}
    target="_blank"
    rel="noopener noreferrer"
    sx={listAppCardSx}
  >
    <Box sx={{ display: "flex", alignItems: "center", p: 1, width: "100%" }}>
      <Avatar src={app.iconUrl} alt={app.name} sx={listAppAvatarSx}>
        {app.name?.[0]}
      </Avatar>
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
          {app.name}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          noWrap
          sx={{ opacity: 0.7 }}
        >
          {app.url ? new URL(app.url).hostname : ""}
        </Typography>
      </Box>
      <Box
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

export const SortableApplication = ({
  app,
  categoryId,
  refetch,
  viewMode,
}: {
  app: Application;
  categoryId: number;
  refetch: () => void;
  viewMode: "list" | "grid";
}) => {
  const navigate = useNavigate();
  const notify = useNotify();
  const { t } = useTranslation();
  const { applicationApi } = useApi();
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

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `app-${app.id}`,
    data: {
      type: "application",
      app,
      categoryId,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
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

  return (
    <Grid
      size={{
        xs: viewMode === "grid" ? 6 : 12,
        sm: viewMode === "grid" ? 4 : 12,
        md: viewMode === "grid" ? 4 : 12,
        lg: viewMode === "grid" ? 4 : 12,
        xl: viewMode === "grid" ? 3 : 12,
      }}
      ref={setNodeRef}
      style={style}
    >
      {viewMode === "grid" ? (
        <Card variant="outlined" sx={gridAppCardSx}>
          <Box sx={{ position: "relative" }}>
            <CardActionArea
              {...attributes}
              {...listeners}
              component="a"
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              sx={gridAppActionAreaSx}
            >
              <Avatar src={app.iconUrl} alt={app.name} sx={gridAppAvatarSx}>
                {app.name?.[0]}
              </Avatar>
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
          listeners={listeners}
        />
      )}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleMenuClose()}
        onClick={(e) => e.stopPropagation()}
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
    </Grid>
  );
};
