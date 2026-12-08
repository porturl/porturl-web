import type { Application } from "../../api/client";

/**
 * Computes the realm access role name for an application, matching the backend
 * convention (`APP_${NAME}_ACCESS` with whitespace replaced by underscores).
 */
export const getAccessRoleName = (app: Application): string => {
  const normalized = (app.name ?? "").toUpperCase().replace(/\s+/g, "_");
  return `APP_${normalized}_ACCESS`;
};

export const hasAppAccess = (
  app: Application,
  userRoles: readonly string[],
): boolean => {
  if (!app.name) {
    return false;
  }
  return userRoles.includes(getAccessRoleName(app));
};

export const hasAppRole = (
  app: Application,
  role: string,
  userRoles: readonly string[],
): boolean => {
  if (!app.clientId?.trim() || app.id === undefined) {
    return false;
  }
  return userRoles.includes(`APP_${app.id}_${role}`);
};
