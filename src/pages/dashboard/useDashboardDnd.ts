import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useTranslation } from "react-i18next";
import {
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragCancelEvent,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useApi } from "../../api/ApiContext";
import { useNotify } from "../../components/NotificationContext";
import {
  parseAppDragId,
  parseCategoryDragId,
  type ActiveDragData,
  type CategoryWithApps,
} from "./types";

interface UseDashboardDndParams {
  localCategories: CategoryWithApps[];
  setLocalCategories: Dispatch<SetStateAction<CategoryWithApps[]>>;
  syncCategoriesCache: (categories: CategoryWithApps[]) => void;
  reloadCategoryApps: (categoryId: number) => void;
  onErrorRefetch: () => void;
  disabled?: boolean;
}

interface DragOrigin {
  type: "category" | "application";
  appId?: number;
  originCategoryId?: number;
  originIndex?: number;
}

const cloneCategories = (cats: CategoryWithApps[]): CategoryWithApps[] =>
  cats.map((c) => ({
    ...c,
    applications: [...c.applications],
  }));

export const useDashboardDnd = ({
  localCategories,
  setLocalCategories,
  syncCategoriesCache,
  reloadCategoryApps,
  onErrorRefetch,
  disabled = false,
}: UseDashboardDndParams) => {
  const { applicationApi, categoryApi } = useApi();
  const notify = useNotify();
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeData, setActiveData] = useState<ActiveDragData | null>(null);
  const [overCategoryId, setOverCategoryId] = useState<number | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  const liveCategoriesRef = useRef<CategoryWithApps[]>(localCategories);
  useEffect(() => {
    liveCategoriesRef.current = localCategories;
  }, [localCategories]);

  const preDragSnapshotRef = useRef<CategoryWithApps[] | null>(null);
  const dragOriginRef = useRef<DragOrigin | null>(null);

  // Keep global grabbing cursor during drag (Modern Web Guidance)
  useEffect(() => {
    if (!activeId) return;
    const prevCursor = document.documentElement.style.cursor;
    document.documentElement.style.cursor = "grabbing";
    return () => {
      document.documentElement.style.cursor = prevCursor;
    };
  }, [activeId]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /**
   * Type-aware collision detection:
   * - Category drags ONLY collide with category widgets (apps inside categories can never hijack drops).
   * - Application drags check pointerWithin on apps first, then pointerWithin on categories
   *   (falling back to closest app inside that hovered category, or the category itself when empty).
   */
  const collisionDetection: CollisionDetection = useCallback((args) => {
    const activeType = (
      args.active.data.current as ActiveDragData | undefined
    )?.type;

    if (activeType === "category") {
      const categoryContainers = args.droppableContainers.filter(
        (c) => (c.data.current as ActiveDragData | undefined)?.type === "category",
      );
      return closestCenter({
        ...args,
        droppableContainers: categoryContainers,
      });
    }

    if (activeType === "application") {
      const appContainers = args.droppableContainers.filter(
        (c) =>
          (c.data.current as ActiveDragData | undefined)?.type ===
          "application",
      );
      const categoryContainers = args.droppableContainers.filter(
        (c) =>
          (c.data.current as ActiveDragData | undefined)?.type === "category",
      );

      // 1. Direct pointer hit on an app card
      const directAppHits = pointerWithin({
        ...args,
        droppableContainers: appContainers,
      });
      if (directAppHits.length > 0) {
        return directAppHits;
      }

      // 2. Pointer inside a category widget: pick closest app inside that category, or the category itself
      const catHits = pointerWithin({
        ...args,
        droppableContainers: categoryContainers,
      });
      if (catHits.length > 0) {
        const hoveredCatId = parseCategoryDragId(String(catHits[0].id));
        if (hoveredCatId !== null) {
          const appsInHoveredCat = appContainers.filter(
            (c) =>
              (c.data.current as ActiveDragData | undefined)?.categoryId ===
              hoveredCatId,
          );
          if (appsInHoveredCat.length > 0) {
            return closestCenter({
              ...args,
              droppableContainers: appsInHoveredCat,
            });
          }
          return catHits;
        }
      }

      // 3. Fallback for keyboard drags / drags near container edges
      return closestCenter({
        ...args,
        droppableContainers:
          appContainers.length > 0 ? appContainers : categoryContainers,
      });
    }

    return closestCenter(args);
  }, []);

  const announce = useCallback((message: string) => {
    setLiveAnnouncement("");
    requestAnimationFrame(() => setLiveAnnouncement(message));
  }, []);

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      if (disabled) return;
      const idStr = String(event.active.id);
      const data = event.active.data.current as ActiveDragData | undefined;
      if (!data) return;

      preDragSnapshotRef.current = cloneCategories(liveCategoriesRef.current);

      if (data.type === "category") {
        const catId = parseCategoryDragId(idStr);
        const idx = liveCategoriesRef.current.findIndex((c) => c.id === catId);
        dragOriginRef.current = {
          type: "category",
          originCategoryId: catId ?? undefined,
          originIndex: idx,
        };
        setActiveId(idStr);
        setActiveData(data);
        setOverCategoryId(null);
      } else if (data.type === "application") {
        const parsed = parseAppDragId(idStr);
        if (!parsed) return;
        const cat = liveCategoriesRef.current.find(
          (c) => c.id === parsed.categoryId,
        );
        const appIdx =
          cat?.applications.findIndex((a) => a.id === parsed.appId) ?? -1;
        dragOriginRef.current = {
          type: "application",
          appId: parsed.appId,
          originCategoryId: parsed.categoryId,
          originIndex: appIdx,
        };
        setActiveId(idStr);
        setActiveData(data);
        setOverCategoryId(parsed.categoryId);
      }
    },
    [disabled],
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      if (disabled) return;
      const { active, over } = event;
      if (!over) {
        setOverCategoryId(null);
        return;
      }

      const activeDataCurrent = active.data.current as
        | ActiveDragData
        | undefined;
      if (activeDataCurrent?.type !== "application") return;

      const origin = dragOriginRef.current;
      if (!origin || origin.type !== "application" || origin.appId === undefined)
        return;

      const overIdStr = String(over.id);
      const overApp = parseAppDragId(overIdStr);
      const overCatId = overApp
        ? overApp.categoryId
        : parseCategoryDragId(overIdStr);

      if (overCatId === null) return;
      setOverCategoryId(overCatId);

      // Find which category currently holds our dragged instance in live state
      const currentCats = liveCategoriesRef.current;
      const activeAppId = origin.appId;
      const currentHoldingCat = currentCats.find((c) =>
        c.id === (activeData?.categoryId ?? origin.originCategoryId) &&
        c.applications.some((a) => a.id === activeAppId),
      );
      if (!currentHoldingCat || currentHoldingCat.id === overCatId) return;

      // Cross-category live preview move (avoid duplicating if app is already in target category)
      const targetCat = currentCats.find((c) => c.id === overCatId);
      if (!targetCat) return;

      const alreadyInTarget = targetCat.applications.some(
        (a) => a.id === activeAppId,
      );
      if (alreadyInTarget) {
        // Don't create duplicate sortable keys during drag preview; handle cleanly on drop
        return;
      }

      const nextCats = cloneCategories(currentCats);
      const source = nextCats.find((c) => c.id === currentHoldingCat.id);
      const dest = nextCats.find((c) => c.id === overCatId);
      if (!source || !dest) return;

      const srcIndex = source.applications.findIndex(
        (a) => a.id === activeAppId,
      );
      if (srcIndex === -1) return;

      const [movedApp] = source.applications.splice(srcIndex, 1);
      if (overApp) {
        const destIdx = dest.applications.findIndex(
          (a) => a.id === overApp.appId,
        );
        if (destIdx !== -1) {
          dest.applications.splice(destIdx, 0, movedApp);
        } else {
          dest.applications.push(movedApp);
        }
      } else {
        dest.applications.push(movedApp);
      }

      liveCategoriesRef.current = nextCats;
      setLocalCategories(nextCats);
      setActiveData((prev) => (prev ? { ...prev, categoryId: overCatId } : prev));
    },
    [disabled, activeData?.categoryId, setLocalCategories],
  );

  const handleDragCancel = useCallback(
    (_event: DragCancelEvent) => {
      if (preDragSnapshotRef.current) {
        liveCategoriesRef.current = preDragSnapshotRef.current;
        setLocalCategories(preDragSnapshotRef.current);
      }
      setActiveId(null);
      setActiveData(null);
      setOverCategoryId(null);
      preDragSnapshotRef.current = null;
      dragOriginRef.current = null;
      announce("Reordering cancelled");
    },
    [setLocalCategories, announce],
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      const snapshot = preDragSnapshotRef.current;
      const origin = dragOriginRef.current;

      setActiveId(null);
      setActiveData(null);
      setOverCategoryId(null);
      preDragSnapshotRef.current = null;
      dragOriginRef.current = null;

      if (disabled || !origin || !over) {
        if (snapshot) {
          liveCategoriesRef.current = snapshot;
          setLocalCategories(snapshot);
        }
        return;
      }

      const activeIdStr = String(active.id);
      const overIdStr = String(over.id);

      // --- 1. Category Widget Reordering ---
      if (origin.type === "category") {
        const activeCatId = parseCategoryDragId(activeIdStr);
        const overCatId = parseCategoryDragId(overIdStr);
        if (
          activeCatId === null ||
          overCatId === null ||
          activeCatId === overCatId
        ) {
          return;
        }

        const updatedCategories = cloneCategories(liveCategoriesRef.current);
        const oldIndex = updatedCategories.findIndex(
          (c) => c.id === activeCatId,
        );
        const newIndex = updatedCategories.findIndex((c) => c.id === overCatId);
        if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

        const moved = arrayMove(updatedCategories, oldIndex, newIndex).map(
          (cat, index) => ({ ...cat, sortOrder: index }),
        );

        liveCategoriesRef.current = moved;
        setLocalCategories(moved);
        syncCategoriesCache(moved);

        const movedCatName = moved[newIndex]?.name ?? "";
        announce(`Moved category ${movedCatName} to position ${newIndex + 1}`);

        try {
          await categoryApi.reorderCategories({
            categoryReorderRequest: moved.map((cat, index) => ({
              id: cat.id,
              sortOrder: index,
            })),
          });
          notify(t("custom.category_order_saved"), { type: "success" });
        } catch {
          notify("Failed to save category order", { type: "error" });
          if (snapshot) {
            liveCategoriesRef.current = snapshot;
            setLocalCategories(snapshot);
            syncCategoriesCache(snapshot);
          } else {
            onErrorRefetch();
          }
        }
        return;
      }

      // --- 2. Application Reordering / Moving ---
      if (
        origin.type !== "application" ||
        origin.appId === undefined ||
        origin.originCategoryId === undefined
      ) {
        return;
      }

      const appId = origin.appId;
      const originCategoryId = origin.originCategoryId;
      const overApp = parseAppDragId(overIdStr);
      const targetCategoryId = overApp
        ? overApp.categoryId
        : parseCategoryDragId(overIdStr);

      if (targetCategoryId === null) {
        if (snapshot) {
          liveCategoriesRef.current = snapshot;
          setLocalCategories(snapshot);
        }
        return;
      }

      const updatedCategories = cloneCategories(liveCategoriesRef.current);

      // Locate where the app currently lives in liveCategories (may have moved in handleDragOver)
      const currentHoldingCat = updatedCategories.find(
        (c) =>
          c.id === targetCategoryId &&
          c.applications.some((a) => a.id === appId),
      ) ??
        updatedCategories.find(
          (c) =>
            c.id === originCategoryId &&
            c.applications.some((a) => a.id === appId),
        );

      const targetCat = updatedCategories.find(
        (c) => c.id === targetCategoryId,
      );
      if (!currentHoldingCat || !targetCat) {
        if (snapshot) {
          liveCategoriesRef.current = snapshot;
          setLocalCategories(snapshot);
        }
        return;
      }

      // Case A: Reorder within the SAME original category
      if (originCategoryId === targetCategoryId) {
        const oldIdx = targetCat.applications.findIndex((a) => a.id === appId);
        const newIdx = overApp
          ? targetCat.applications.findIndex((a) => a.id === overApp.appId)
          : targetCat.applications.length - 1;

        if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) {
          return;
        }

        targetCat.applications = arrayMove(
          targetCat.applications,
          oldIdx,
          newIdx,
        );

        const wasAlphabetical =
          targetCat.applicationSortMode === "ALPHABETICAL";
        if (wasAlphabetical) {
          targetCat.applicationSortMode = "CUSTOM";
        }

        liveCategoriesRef.current = updatedCategories;
        setLocalCategories(updatedCategories);
        if (wasAlphabetical) {
          syncCategoriesCache(updatedCategories);
        }

        const movedAppName = targetCat.applications[newIdx]?.name ?? "";
        announce(
          `Moved ${movedAppName} to position ${newIdx + 1} in ${targetCat.name}`,
        );

        try {
          const updatedCatDto =
            await categoryApi.reorderApplicationsInCategory({
              id: targetCategoryId,
              requestBody: targetCat.applications
                .map((a) => a.id)
                .filter((id): id is number => id !== undefined),
            });

          // Sync exact sortMode returned by server
          if (updatedCatDto?.applicationSortMode) {
            setLocalCategories((prev) => {
              const next = prev.map((c) =>
                c.id === targetCategoryId
                  ? {
                      ...c,
                      applicationSortMode: updatedCatDto.applicationSortMode,
                    }
                  : c,
              );
              liveCategoriesRef.current = next;
              syncCategoriesCache(next);
              return next;
            });
          }

          if (wasAlphabetical) {
            notify(
              t("custom.sort_mode_switched_custom", { name: targetCat.name }),
              { type: "info" },
            );
          } else {
            notify(t("custom.application_order_saved"), { type: "success" });
          }
        } catch {
          notify("Failed to save application order", { type: "error" });
          if (snapshot) {
            liveCategoriesRef.current = snapshot;
            setLocalCategories(snapshot);
            syncCategoriesCache(snapshot);
          } else {
            onErrorRefetch();
          }
        }
        return;
      }

      // Case B: Cross-category move (originCategoryId !== targetCategoryId)
      let finalTargetIndex: number;
      if (currentHoldingCat.id === targetCategoryId) {
        // Already preview-moved in handleDragOver; adjust index if dropped on a specific app
        const currentIdx = targetCat.applications.findIndex(
          (a) => a.id === appId,
        );
        const overIdx = overApp
          ? targetCat.applications.findIndex((a) => a.id === overApp.appId)
          : targetCat.applications.length - 1;
        if (currentIdx !== -1 && overIdx !== -1 && currentIdx !== overIdx) {
          targetCat.applications = arrayMove(
            targetCat.applications,
            currentIdx,
            overIdx,
          );
          finalTargetIndex = overIdx;
        } else {
          finalTargetIndex =
            currentIdx !== -1 ? currentIdx : targetCat.applications.length - 1;
        }
      } else {
        // App wasn't preview-moved (e.g., already existed in targetCat for multi-category app)
        const srcIdx = currentHoldingCat.applications.findIndex(
          (a) => a.id === appId,
        );
        if (srcIdx === -1) return;
        const [movedApp] = currentHoldingCat.applications.splice(srcIdx, 1);

        const existingDestIdx = targetCat.applications.findIndex(
          (a) => a.id === appId,
        );
        if (existingDestIdx !== -1) {
          targetCat.applications.splice(existingDestIdx, 1);
        }
        const insertIdx = overApp
          ? targetCat.applications.findIndex((a) => a.id === overApp.appId)
          : targetCat.applications.length;
        finalTargetIndex =
          insertIdx !== -1 ? insertIdx : targetCat.applications.length;
        targetCat.applications.splice(finalTargetIndex, 0, movedApp);
      }

      liveCategoriesRef.current = updatedCategories;
      setLocalCategories(updatedCategories);

      const movedAppName = targetCat.applications[finalTargetIndex]?.name ?? "";
      announce(`Moved ${movedAppName} to ${targetCat.name}`);

      try {
        const updatedTargetCat = await applicationApi.moveApplication({
          id: appId,
          moveApplicationRequest: {
            fromCategoryId: originCategoryId,
            toCategoryId: targetCategoryId,
            targetIndex: finalTargetIndex,
          },
        });
        notify(t("custom.application_moved"), { type: "success" });

        // If target category is sorted ALPHABETICAL, reload its apps so UI matches alphabetical order
        if (
          updatedTargetCat?.applicationSortMode === "ALPHABETICAL" ||
          targetCat.applicationSortMode === "ALPHABETICAL"
        ) {
          reloadCategoryApps(targetCategoryId);
        }
      } catch {
        notify("Failed to move application", { type: "error" });
        if (snapshot) {
          liveCategoriesRef.current = snapshot;
          setLocalCategories(snapshot);
        } else {
          onErrorRefetch();
        }
      }
    },
    [
      disabled,
      categoryApi,
      applicationApi,
      setLocalCategories,
      syncCategoriesCache,
      reloadCategoryApps,
      onErrorRefetch,
      notify,
      announce,
      t,
    ],
  );

  return {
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
  };
};
