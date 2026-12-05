import type { Application, Category } from "../../api/client";

export interface CategoryWithApps extends Category {
  id: number;
  name: string;
  applications: Application[];
  isLoadingApps?: boolean;
}

export interface DashboardOutletContext {
  refetch: (
    appId?: number,
    categoryIds?: number[],
    categoryId?: number,
    newName?: string,
  ) => void;
}

export interface ActiveDragData {
  type: "application" | "category";
  app?: Application;
  category?: CategoryWithApps;
  categoryId?: number;
}

export const toCategoryDragId = (categoryId: number): string =>
  `cat-${categoryId}`;

export const toAppDragId = (categoryId: number, appId: number): string =>
  `app-${categoryId}-${appId}`;

export const parseCategoryDragId = (id: string): number | null => {
  if (!id.startsWith("cat-")) return null;
  const parsed = Number(id.slice(4));
  return Number.isFinite(parsed) ? parsed : null;
};

export const parseAppDragId = (
  id: string,
): { categoryId: number; appId: number } | null => {
  if (!id.startsWith("app-")) return null;
  const parts = id.split("-");
  if (parts.length !== 3) return null;
  const categoryId = Number(parts[1]);
  const appId = Number(parts[2]);
  if (!Number.isFinite(categoryId) || !Number.isFinite(appId)) return null;
  return { categoryId, appId };
};
