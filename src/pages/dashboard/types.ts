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
  category?: Category;
  categoryId?: number;
}
