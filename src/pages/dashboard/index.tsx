import { useCallback, useMemo, useState, type MouseEvent } from "react";
import { Outlet, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FolderIcon from "@mui/icons-material/Folder";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PublishIcon from "@mui/icons-material/Publish";
import TuneIcon from "@mui/icons-material/Tune";
import { DndContext, MeasuringStrategy } from "@dnd-kit/core";
import { rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { useApi } from "../../api/ApiContext";
import type {
  Application,
  CategoryApplicationSortModeEnum,
} from "../../api/client";
import { useHeader } from "../../components/HeaderContext";
import { useNotify } from "../../components/NotificationContext";
import { DashboardDragOverlay } from "./DashboardDragOverlay";
import { dashboardGridSx, visuallyHiddenSx } from "./Dashboard.styles";
import { ManageCategoriesDialog } from "./ManageCategoriesDialog";
import { SortableCategory } from "./SortableCategory";
import { useDashboardData } from "./useDashboardData";
import { useDashboardDnd } from "./useDashboardDnd";
import {
  toCategoryDragId,
  type DashboardOutletContext,
} from "./types";

const measuringConfig = {
  droppable: {
    strategy: MeasuringStrategy.Always,
  },
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { categoryApi, adminApi } = useApi();
  const notify = useNotify();
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [layoutMenuAnchor, setLayoutMenuAnchor] =
    useState<null | HTMLElement>(null);
  const [manageCategoriesApp, setManageCategoriesApp] =
    useState<Application | null>(null);

  const { searchQuery } = useHeader();
  const isSearchActive = searchQuery.trim().length > 0;

  const {
    categories,
    localCategories,
    setLocalCategories,
    filteredCategories,
    isAdmin,
    isLoading,
    error,
    refetch,
    handleRefresh,
    syncCategoriesCache,
    reloadCategoryApps,
    viewMode,
    handleToggleViewMode,
  } = useDashboardData(searchQuery);

  const handleResetLayout = useCallback(async () => {
    setLayoutMenuAnchor(null);
    if (!window.confirm(t("custom.reset_layout_confirm"))) return;
    try {
      await categoryApi.resetUserLayout();
      notify(t("custom.reset_layout_success"), { type: "success" });
      handleRefresh();
    } catch {
      notify("Failed to reset layout", { type: "error" });
    }
  }, [categoryApi, handleRefresh, notify, t]);

  const handleSaveAsDefault = useCallback(async () => {
    setLayoutMenuAnchor(null);
    if (!window.confirm(t("custom.save_as_default_confirm"))) return;
    try {
      await adminApi.saveLayoutAsGlobalDefault();
      notify(t("custom.save_as_default_success"), { type: "success" });
    } catch {
      notify("Failed to save global default layout", { type: "error" });
    }
  }, [adminApi, notify, t]);

  const handleToggleSortMode = useCallback(
    async (
      categoryId: number,
      nextMode: CategoryApplicationSortModeEnum,
    ) => {
      try {
        const updated = await categoryApi.updateCategorySortMode({
          id: categoryId,
          updateCategorySortModeRequest: { applicationSortMode: nextMode },
        });
        setLocalCategories((prev) => {
          const next = prev.map((c) =>
            c.id === categoryId
              ? { ...c, applicationSortMode: updated.applicationSortMode }
              : c,
          );
          syncCategoriesCache(next);
          return next;
        });
        reloadCategoryApps(categoryId);
      } catch {
        notify("Failed to update sort mode", { type: "error" });
      }
    },
    [
      categoryApi,
      setLocalCategories,
      syncCategoriesCache,
      reloadCategoryApps,
      notify,
    ],
  );

  const headerActions = useMemo(
    () => (
      <>
        <Tooltip title={t("custom.layout_actions")}>
          <IconButton
            color="inherit"
            size="small"
            aria-label={t("custom.layout_actions")}
            onClick={(e: MouseEvent<HTMLElement>) =>
              setLayoutMenuAnchor(e.currentTarget)
            }
          >
            <TuneIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Menu
          anchorEl={layoutMenuAnchor}
          open={Boolean(layoutMenuAnchor)}
          onClose={() => setLayoutMenuAnchor(null)}
        >
          <MenuItem onClick={() => void handleResetLayout()}>
            <ListItemIcon>
              <RestartAltIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t("custom.reset_layout")}</ListItemText>
          </MenuItem>
          {isAdmin && (
            <MenuItem onClick={() => void handleSaveAsDefault()}>
              <ListItemIcon>
                <PublishIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>{t("custom.save_as_default_layout")}</ListItemText>
            </MenuItem>
          )}
        </Menu>
      </>
    ),
    [layoutMenuAnchor, isAdmin, handleResetLayout, handleSaveAsDefault, t],
  );

  useHeader({
    title: t("pages.applications"),
    actions: headerActions,
    showSearch: true,
    onRefresh: handleRefresh,
    viewMode,
    onToggleViewMode: handleToggleViewMode,
  });

  const {
    sensors,
    collisionDetection,
    activeId,
    activeData,
    overCategoryId,
    liveAnnouncement,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  } = useDashboardDnd({
    localCategories,
    setLocalCategories,
    syncCategoriesCache,
    reloadCategoryApps,
    onErrorRefetch: () => void refetch(),
    disabled: isSearchActive,
  });

  const manageAppCategoryIds = useMemo(() => {
    if (!manageCategoriesApp?.id) return [];
    const fromDashboard = localCategories
      .filter((c) =>
        c.applications.some((a) => a.id === manageCategoriesApp.id),
      )
      .map((c) => c.id);
    if (fromDashboard.length > 0) return fromDashboard;
    return (manageCategoriesApp.categories ?? [])
      .map((c) => c.id)
      .filter((id): id is number => id !== undefined);
  }, [manageCategoriesApp, localCategories]);

  const outletContext = useMemo<DashboardOutletContext>(
    () => ({ refetch: handleRefresh }),
    [handleRefresh],
  );

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          {error instanceof Error ? error.message : String(error)}
        </Alert>
      </Box>
    );
  }

  if (!categories) return null;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, pb: 10 }}>
      <Typography
        component="p"
        role="status"
        aria-live="polite"
        sx={visuallyHiddenSx}
      >
        {liveAnnouncement}
      </Typography>

      {isSearchActive && (
        <Box sx={{ mb: 2 }}>
          <Chip
            label={t("custom.reorder_disabled_search")}
            size="small"
            variant="outlined"
          />
        </Box>
      )}

      {filteredCategories.length === 0 && (
        <Box sx={{ textAlign: "center", mt: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No applications found matching your search.
          </Typography>
        </Box>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        measuring={measuringConfig}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={(event) => void handleDragEnd(event)}
        onDragCancel={handleDragCancel}
      >
        <SortableContext
          items={filteredCategories.map((c) => toCategoryDragId(c.id))}
          strategy={rectSortingStrategy}
        >
          <Box sx={dashboardGridSx(viewMode)}>
            {filteredCategories.map((category) => (
              <SortableCategory
                key={category.id}
                category={category}
                onEditClick={(id) => navigate(`/categories/${id}`)}
                refetch={handleRefresh}
                viewMode={viewMode}
                isAdmin={isAdmin}
                isDragDisabled={isSearchActive}
                isDropOver={
                  activeData?.type === "application" &&
                  overCategoryId === category.id
                }
                onManageAppCategories={(app) => setManageCategoriesApp(app)}
                onToggleSortMode={(catId, mode) =>
                  void handleToggleSortMode(catId, mode)
                }
              />
            ))}
          </Box>
        </SortableContext>

        <DashboardDragOverlay activeId={activeId} activeData={activeData} />
      </DndContext>

      <ManageCategoriesDialog
        app={manageCategoriesApp}
        currentCategoryIds={manageAppCategoryIds}
        onClose={() => setManageCategoriesApp(null)}
        onSaved={() => handleRefresh()}
      />

      <SpeedDial
        ariaLabel={t("custom.add_actions")}
        sx={{ position: "fixed", bottom: 16, right: 16 }}
        icon={<SpeedDialIcon />}
        open={speedDialOpen}
        onOpen={(_event, reason) => {
          if (reason === "toggle") setSpeedDialOpen(true);
        }}
        onClose={() => setSpeedDialOpen(false)}
      >
        {isAdmin && (
          <SpeedDialAction
            key="add-app"
            icon={<AddIcon />}
            tooltipTitle={t("custom.create_application")}
            onClick={() => navigate("/applications/create")}
          />
        )}
        <SpeedDialAction
          key="add-category"
          icon={<FolderIcon />}
          tooltipTitle={t("custom.create_category")}
          onClick={() => navigate("/categories/create")}
        />
      </SpeedDial>

      <Outlet context={outletContext} />
    </Box>
  );
};

export default Dashboard;
