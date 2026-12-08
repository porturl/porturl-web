import type { User } from "../api/client";

export const getUserFullName = (user?: User | null): string => {
  const parts = [user?.firstName?.trim(), user?.lastName?.trim()].filter(
    (part): part is string => Boolean(part),
  );
  return parts.join(" ");
};

export const getUserDisplayName = (user?: User | null): string => {
  const fullName = getUserFullName(user);
  if (fullName) {
    return fullName;
  }
  return user?.username?.trim() || user?.email?.trim() || "";
};

export const getUserInitials = (user?: User | null): string => {
  const first = user?.firstName?.trim();
  const last = user?.lastName?.trim();
  if (first && last) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
  }
  const source =
    first || last || user?.username?.trim() || user?.email?.trim() || "";
  return source.charAt(0).toUpperCase();
};
