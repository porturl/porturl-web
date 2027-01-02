import type { Application, ApplicationUrl } from "../api/client";

export const getDefaultUrl = (app: Application): string => {
  const defaultEntry = app.urls?.find((u) => u.isDefault && u.url?.trim());
  if (defaultEntry?.url) {
    return defaultEntry.url;
  }
  const firstEntry = app.urls?.find((u) => u.url?.trim());
  if (firstEntry?.url) {
    return firstEntry.url;
  }
  return app.url ?? "";
};

export const getAlternateUrls = (app: Application): ApplicationUrl[] => {
  const valid = (app.urls ?? []).filter((entry): entry is ApplicationUrl =>
    Boolean(entry.url && entry.url.trim()),
  );
  if (valid.length <= 1) {
    return [];
  }
  const defaultIndex = valid.findIndex((entry) => entry.isDefault === true);
  const effectiveDefaultIndex = defaultIndex >= 0 ? defaultIndex : 0;
  return valid.filter((_, index) => index !== effectiveDefaultIndex);
};

export const formatUrlHost = (rawUrl?: string): string => {
  if (!rawUrl) return "";
  try {
    return new URL(rawUrl).host;
  } catch {
    return rawUrl;
  }
};
