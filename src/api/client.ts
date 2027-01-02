import {
  AdminApi,
  ApplicationApi,
  BrandingApi,
  CategoryApi,
  Configuration,
  ImageApi,
  UserApi,
  type Middleware,
} from "../generated/api";

export type {
  Application,
  ApplicationCreateRequest,
  ApplicationExport,
  ApplicationUpdateRequest,
  ApplicationUrl,
  ApplicationWithRolesDto,
  Branding,
  BrandingExport,
  BrandingUpdateRequest,
  Category,
  CategoryApplicationSortModeEnum,
  CategoryExport,
  CategoryReorderRequest,
  ExportData,
  FaviconFetchRequest,
  IconCatalogEntry,
  IconFetchRequest,
  ImageUploadResponse,
  KeycloakClientDto,
  MoveApplicationRequest,
  User,
  UserUpdateRequest,
} from "../generated/api";

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export interface PortUrlApiClients {
  adminApi: AdminApi;
  applicationApi: ApplicationApi;
  brandingApi: BrandingApi;
  categoryApi: CategoryApi;
  imageApi: ImageApi;
  userApi: UserApi;
}

const stripApiSuffix = (url: string): string => {
  const withoutTrailingSlash = url.endsWith("/") ? url.slice(0, -1) : url;
  return withoutTrailingSlash.endsWith("/api")
    ? withoutTrailingSlash.slice(0, -4)
    : withoutTrailingSlash;
};

const httpErrorMiddleware: Middleware = {
  post: async ({ response }) => {
    if (response.ok) {
      return response;
    }

    const text = await response.text();
    let body: unknown = text;
    let message = response.statusText || `HTTP ${response.status}`;

    if (text) {
      try {
        const parsed = JSON.parse(text) as { message?: string };
        body = parsed;
        if (parsed && typeof parsed.message === "string" && parsed.message) {
          message = parsed.message;
        }
      } catch {
        message = text;
      }
    }

    throw new ApiError(message, response.status, body);
  },
};

export const createApiClients = (
  entrypoint: string,
  accessToken?: string,
): PortUrlApiClients => {
  const apiUrl = new URL(entrypoint, window.location.href);
  const basePath = stripApiSuffix(apiUrl.toString());

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const configuration = new Configuration({
    basePath,
    headers,
    middleware: [httpErrorMiddleware],
  });

  return {
    adminApi: new AdminApi(configuration),
    applicationApi: new ApplicationApi(configuration),
    brandingApi: new BrandingApi(configuration),
    categoryApi: new CategoryApi(configuration),
    imageApi: new ImageApi(configuration),
    userApi: new UserApi(configuration),
  };
};
