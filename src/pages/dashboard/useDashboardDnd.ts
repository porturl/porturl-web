import { useState, type Dispatch, type SetStateAction } from "react";
import {
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useApi } from "../../api/ApiContext";
import { useNotify } from "../../components/NotificationContext";
import type { Application } from "../../api/client";
import type { ActiveDragData, CategoryWithApps } from "./types";

interface UseDashboardDndParams {
  localCategories: CategoryWithApps[];
  setLocalCategories: Dispatch<SetStateAction<CategoryWithApps[]>>;
  onErrorRefetch: () => void;
}

export const useDashboardDnd = ({
  localCategories,
  setLocalCategories,
  onErrorRefetch,
}: UseDashboardDndParams) => {
  const { applicationApi, categoryApi } = useApi();
  const notify = useNotify();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeData, setActiveData] = useState<ActiveDragData | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 10 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id.toString());
    setActiveData(event.active.data.current as unknown as ActiveDragData);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeIdStr = active.id.toString();
    const overIdStr = over.id.toString();

    if (
      activeIdStr.startsWith("app-") &&
      overIdStr.startsWith("cat-") &&
      activeData?.app
    ) {
      const activeAppId = activeData.app.id;
      const overCatId = Number(overIdStr.replace("cat-", ""));
      const activeCatId = activeData.categoryId;

      if (activeCatId === overCatId) return;

      setLocalCategories((prev) => {
        const newCats = prev.map((c) => ({
          ...c,
          applications: [...c.applications],
        }));
        const activeCat = newCats.find((c) => c.id === activeCatId);
        const overCat = newCats.find((c) => c.id === overCatId);

        if (activeCat && overCat) {
          const appIndex = activeCat.applications.findIndex(
            (a: Application) => a.id === activeAppId,
          );
          if (appIndex !== -1) {
            const [app] = activeCat.applications.splice(appIndex, 1);
            overCat.applications.push(app);
            setActiveData({ ...activeData, categoryId: overCatId });
          }
        }
        return newCats;
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveData(null);

    if (!over) return;

    const activeIdStr = active.id.toString();
    const overIdStr = over.id.toString();

    if (activeIdStr === overIdStr) return;

    const updatedCategories = localCategories.map((c) => ({
      ...c,
      applications: [...c.applications],
    }));

    if (activeIdStr.startsWith("cat-") && overIdStr.startsWith("cat-")) {
      const oldIndex = updatedCategories.findIndex(
        (c) => `cat-${c.id}` === activeIdStr,
      );
      const newIndex = updatedCategories.findIndex(
        (c) => `cat-${c.id}` === overIdStr,
      );
      const moved = arrayMove(updatedCategories, oldIndex, newIndex);

      const reorderRequest = moved.map((cat, index) => ({
        id: cat.id,
        sortOrder: index,
      }));

      setLocalCategories(moved);

      try {
        await categoryApi.reorderCategories({
          categoryReorderRequest: reorderRequest,
        });
        notify("Category order saved", { type: "success" });
      } catch {
        notify("Failed to save category order", { type: "error" });
        onErrorRefetch();
      }
      return;
    }

    if (!activeIdStr.startsWith("app-")) return;

    const appId = Number(activeIdStr.replace("app-", ""));
    let activeCat: CategoryWithApps | undefined;
    let appIndex = -1;

    updatedCategories.forEach((cat) => {
      const idx = cat.applications.findIndex(
        (a: Application) => `app-${a.id}` === activeIdStr,
      );
      if (idx !== -1) {
        activeCat = cat;
        appIndex = idx;
      }
    });

    if (!activeCat) return;

    if (overIdStr.startsWith("app-")) {
      let overCat: CategoryWithApps | undefined;
      let overIndex = -1;

      updatedCategories.forEach((cat) => {
        const idx = cat.applications.findIndex(
          (a: Application) => `app-${a.id}` === overIdStr,
        );
        if (idx !== -1) {
          overCat = cat;
          overIndex = idx;
        }
      });

      if (!overCat) return;

      if (activeCat.id === overCat.id) {
        activeCat.applications = arrayMove(
          activeCat.applications,
          appIndex,
          overIndex,
        );
        setLocalCategories(updatedCategories);
        try {
          await categoryApi.reorderApplicationsInCategory({
            id: activeCat.id,
            requestBody: activeCat.applications
              .map((a) => a.id)
              .filter((id): id is number => id !== undefined),
          });
          notify("Application order saved", { type: "success" });
        } catch {
          notify("Failed to save application order", { type: "error" });
          onErrorRefetch();
        }
      } else {
        const [app] = activeCat.applications.splice(appIndex, 1);
        overCat.applications.splice(overIndex, 0, app);
        setLocalCategories(updatedCategories);
        try {
          await applicationApi.moveApplication({
            id: appId,
            moveApplicationRequest: {
              fromCategoryId: activeCat.id,
              toCategoryId: overCat.id,
              targetIndex: overIndex,
            },
          });
          notify("Application moved", { type: "success" });
        } catch {
          notify("Failed to move application", { type: "error" });
          onErrorRefetch();
        }
      }
    } else if (overIdStr.startsWith("cat-")) {
      const overCatId = Number(overIdStr.replace("cat-", ""));
      const overCat = updatedCategories.find((c) => c.id === overCatId);

      if (overCat && activeCat.id !== overCat.id) {
        const [app] = activeCat.applications.splice(appIndex, 1);
        overCat.applications.push(app);
        setLocalCategories(updatedCategories);
        try {
          await applicationApi.moveApplication({
            id: appId,
            moveApplicationRequest: {
              fromCategoryId: activeCat.id,
              toCategoryId: overCat.id,
              targetIndex: overCat.applications.length - 1,
            },
          });
          notify("Application moved", { type: "success" });
        } catch {
          notify("Failed to move application", { type: "error" });
          onErrorRefetch();
        }
      }
    }
  };

  return {
    sensors,
    activeId,
    activeData,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  };
};
