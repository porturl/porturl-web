import { useMemo, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FolderIcon from "@mui/icons-material/Folder";
import { closestCenter, DndContext } from "@dnd-kit/core";
import {
  rectSortingStrategy,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useHeader } from "../../components/HeaderContext";
import { DashboardDragOverlay } from "./DashboardDragOverlay";
import { SortableCategory } from "./SortableCategory";
import { useDashboardData } from "./useDashboardData";
import { useDashboardDnd } from "./useDashboardDnd";
import type { DashboardOutletContext } from "./types";

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [speedDialOpen, setSpeedDialOpen] = useState(false);

  // Read searchQuery first, then register header controls once handlers exist
  const { searchQuery } = useHeader();
  const {
    categories,
    localCategories,
    setLocalCategories,
    filteredCategories,
    isLoading,
    error,
    refetch,
    handleRefresh,
    viewMode,
    handleToggleViewMode,
  } = useDashboardData(searchQuery);

  const headerActions = useMemo(() => null, []);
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
    activeId,
    activeData,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  } = useDashboardDnd({
    localCategories,
    setLocalCategories,
    onErrorRefetch: () => void refetch(),
  });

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
      {filteredCategories.length === 0 && (
        <Box sx={{ textAlign: "center", mt: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No applications found matching your search.
          </Typography>
        </Box>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={filteredCategories.map((c) => `cat-${c.id}`)}
          strategy={
            viewMode === "grid"
              ? rectSortingStrategy
              : verticalListSortingStrategy
          }
        >
          <Grid container spacing={3}>
            {filteredCategories.map((category) => (
              <SortableCategory
                key={category.id}
                category={category}
                onEditClick={(id) => navigate(`/categories/${id}`)}
                refetch={handleRefresh}
                viewMode={viewMode}
              />
            ))}
          </Grid>
        </SortableContext>

        <DashboardDragOverlay activeId={activeId} activeData={activeData} />
      </DndContext>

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
        <SpeedDialAction
          key="add-app"
          icon={<AddIcon />}
          tooltipTitle={t("custom.create_application")}
          onClick={() => navigate("/applications/create")}
        />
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
