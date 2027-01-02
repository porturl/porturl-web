import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApi } from "../../api/ApiContext";
import type { Application, Category } from "../../api/client";
import type { CategoryWithApps } from "./types";

export const useDashboardData = (searchQuery: string) => {
  const { categoryApi, userApi } = useApi();
  const queryClient = useQueryClient();
  const [localCategories, setLocalCategories] = useState<CategoryWithApps[]>(
    [],
  );
  const [viewMode, setViewMode] = useState<"list" | "grid">(
    (localStorage.getItem("dashboardViewMode") as "list" | "grid") || "grid",
  );
  const fetchingIds = useRef(new Set<number>());
  const lastRefreshCountRef = useRef(0);
  const [refreshCount, setRefreshCount] = useState(0);

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => {
      const next = prev === "grid" ? "list" : "grid";
      localStorage.setItem("dashboardViewMode", next);
      return next;
    });
  }, []);

  const { data: userRoles = [] } = useQuery({
    queryKey: ["users", "current", "roles"],
    queryFn: () => userApi.getCurrentUserRoles(),
    staleTime: 5 * 60 * 1000,
  });

  const isAdmin = useMemo(() => userRoles.includes("ROLE_ADMIN"), [userRoles]);

  const {
    data: categories,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["dashboard", "categories"],
    queryFn: () => categoryApi.findAllCategories(),
  });

  const syncCategoriesCache = useCallback(
    (nextCategories: CategoryWithApps[]) => {
      const stripped: Category[] = nextCategories.map((cat, index) => ({
        id: cat.id,
        name: cat.name,
        sortOrder: index,
        applicationSortMode: cat.applicationSortMode,
        description: cat.description,
        isPersonal: cat.isPersonal,
      }));
      queryClient.setQueryData<Category[]>(
        ["dashboard", "categories"],
        stripped,
      );
    },
    [queryClient],
  );

  const reloadCategoryApps = useCallback((categoryId: number) => {
    fetchingIds.current.delete(categoryId);
    setLocalCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId ? { ...c, isLoadingApps: true } : c,
      ),
    );
  }, []);

  const handleRefresh = useCallback(
    (
      appId?: number,
      newCategoryIds?: number[],
      categoryId?: number,
      newName?: string,
    ) => {
      if (categoryId !== undefined) {
        fetchingIds.current.delete(categoryId);
        setLocalCategories((prev) =>
          prev.map((c) =>
            c.id === categoryId
              ? { ...c, name: newName || c.name, isLoadingApps: true }
              : c,
          ),
        );
      } else if (appId !== undefined && newCategoryIds) {
        setLocalCategories((prev) => {
          const oldCategoryIds = prev
            .filter((c) => c.applications?.some((a) => a.id === appId))
            .map((c) => c.id);
          const affectedIds = Array.from(
            new Set([...oldCategoryIds, ...newCategoryIds]),
          );
          affectedIds.forEach((id) => fetchingIds.current.delete(id));
          return prev.map((c) =>
            affectedIds.includes(c.id) ? { ...c, isLoadingApps: true } : c,
          );
        });
      } else {
        fetchingIds.current.clear();
        setRefreshCount((prev) => prev + 1);
        void refetch();
      }
    },
    [refetch],
  );

  // Sync fetched categories into local state
  useEffect(() => {
    if (categories) {
      const isFullRefresh = refreshCount !== lastRefreshCountRef.current;
      lastRefreshCountRef.current = refreshCount;

      setLocalCategories((prev) =>
        categories
          .filter((c): c is Category & { id: number } => c.id !== undefined)
          .map((c) => {
            const existing = prev.find((p) => p.id === c.id);
            if (existing && !isFullRefresh) {
              return { ...existing, ...c, name: c.name ?? existing.name };
            }
            return {
              ...c,
              name: c.name ?? "",
              applications: [],
              isLoadingApps: true,
            };
          }),
      );
    }
  }, [categories, refreshCount]);

  // Load applications per category asynchronously
  useEffect(() => {
    if (localCategories.length === 0) return;

    localCategories.forEach((category) => {
      if (category.isLoadingApps && !fetchingIds.current.has(category.id)) {
        fetchingIds.current.add(category.id);
        categoryApi
          .findApplicationsByCategory({ id: category.id })
          .then((apps) => {
            fetchingIds.current.delete(category.id);
            setLocalCategories((prev) =>
              prev.map((c) =>
                c.id === category.id
                  ? { ...c, applications: apps, isLoadingApps: false }
                  : c,
              ),
            );
          })
          .catch((err: unknown) => {
            fetchingIds.current.delete(category.id);
            console.error(
              `Failed to load apps for category ${category.id}`,
              err,
            );
            setLocalCategories((prev) =>
              prev.map((c) =>
                c.id === category.id ? { ...c, isLoadingApps: false } : c,
              ),
            );
          });
      }
    });
  }, [localCategories, categoryApi]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery) return localCategories;

    const query = searchQuery.toLowerCase();
    return localCategories
      .map((category) => {
        const categoryNameMatches = category.name.toLowerCase().includes(query);
        const filteredApps = category.applications.filter(
          (app: Application) =>
            app.name?.toLowerCase().includes(query) ||
            app.url?.toLowerCase().includes(query) ||
            app.urls?.some(
              (entry) =>
                entry.url?.toLowerCase().includes(query) ||
                entry.label?.toLowerCase().includes(query),
            ),
        );

        if (categoryNameMatches || filteredApps.length > 0) {
          return {
            ...category,
            applications: categoryNameMatches
              ? category.applications
              : filteredApps,
          };
        }
        return null;
      })
      .filter((category): category is CategoryWithApps => category !== null);
  }, [localCategories, searchQuery]);

  return {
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
  };
};
