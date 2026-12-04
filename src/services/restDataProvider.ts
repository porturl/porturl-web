import {
  fetchUtils,
  type CreateResult,
  type DataProvider,
  type Identifier,
  type UpdateResult,
} from "react-admin";
import simpleRestProvider from "ra-data-simple-rest";
import {
  createApiClients,
  type Application,
  type ApplicationCreateRequest,
  type ApplicationUpdateRequest,
  type Category,
  type ExportData,
  type KeycloakClientDto,
} from "../api/client";

export const removeTrailingSlash = (url: string) => {
  if (url.endsWith("/")) {
    return url.slice(0, -1);
  }
  return url;
};

interface ApplicationFormIcon {
  rawFile?: File;
}

interface ApplicationFormData {
  name?: string;
  url?: string;
  icon?: string | ApplicationFormIcon;
  categories?: Category[];
  availableRoles?: string[];
  roles?: string[];
  clientId?: string | null;
  realm?: string | null;
}

export interface PortUrlDataProvider extends DataProvider {
  exportData: () => Promise<{ data: ExportData }>;
  importData: (params: { data: ExportData }) => Promise<{ data: void }>;
  scanRealmClients: (params: {
    realm: string;
  }) => Promise<{ data: KeycloakClientDto[] }>;
  listRealms: () => Promise<{ data: string[] }>;
  getApplicationRoles: (id: Identifier) => Promise<{ data: string[] }>;
  findAllCategories: () => Promise<{ data: Category[] }>;
  reorderCategories: (params: {
    data: Array<{ id: Identifier; sortOrder: number }>;
  }) => Promise<{ data: void }>;
  reorderApplicationsInCategory: (
    id: Identifier,
    applicationIds: Identifier[],
  ) => Promise<{ data: void }>;
  moveApplication: (
    id: Identifier,
    params: {
      fromCategoryId: Identifier;
      toCategoryId: Identifier;
      targetIndex: number;
    },
  ) => Promise<{ data: void }>;
  findApplicationsByCategory: (
    id: Identifier,
  ) => Promise<{ data: Application[] }>;
}

const resolveApplicationIcon = async (
  icon: string | ApplicationFormIcon | undefined,
  upload: (file: File) => Promise<string | undefined>,
): Promise<string | undefined> => {
  if (icon && typeof icon === "object" && icon.rawFile instanceof File) {
    return upload(icon.rawFile);
  }
  return typeof icon === "string" ? icon : undefined;
};

export default (
  entrypoint: string,
  httpClient = fetchUtils.fetchJson,
  accessToken?: string,
): PortUrlDataProvider => {
  const apiUrl = new URL(entrypoint, window.location.href);
  const normalizedEntrypoint = removeTrailingSlash(apiUrl.toString());

  // Use simpleRestProvider for generic React Admin CRUD (pagination/filter/sort/bulk),
  // and the OpenAPI-generated fetch clients for typed PortUrl endpoints.
  const baseDataProvider = simpleRestProvider(normalizedEntrypoint, httpClient);
  const { adminApi, applicationApi, categoryApi, imageApi } = createApiClients(
    normalizedEntrypoint,
    accessToken,
  );

  const uploadIconFile = async (file: File): Promise<string | undefined> => {
    const response = await imageApi.uploadImage({ file });
    return response.filename;
  };

  return {
    ...baseDataProvider,
    update: async (resource, params) => {
      if (resource === "applications") {
        const data = params.data as ApplicationFormData;
        const icon = await resolveApplicationIcon(data.icon, uploadIconFile);
        const request: ApplicationUpdateRequest = {
          name: data.name,
          url: data.url,
          icon,
          categories: data.categories,
          availableRoles: data.availableRoles,
          clientId: data.clientId,
          realm: data.realm,
        };
        const updated = await applicationApi.updateApplication({
          id: Number(params.id),
          applicationUpdateRequest: request,
        });
        return { data: updated } as unknown as UpdateResult;
      }
      return baseDataProvider.update(resource, params);
    },
    create: async (resource, params) => {
      if (resource === "applications") {
        const data = params.data as ApplicationFormData;
        const icon = await resolveApplicationIcon(data.icon, uploadIconFile);
        const request: ApplicationCreateRequest = {
          name: data.name,
          url: data.url,
          icon,
          categories: data.categories,
          roles: data.roles,
          clientId: data.clientId,
          realm: data.realm,
        };
        const created = await applicationApi.createApplication({
          applicationCreateRequest: request,
        });
        return { data: created } as unknown as CreateResult;
      }
      return baseDataProvider.create(resource, params);
    },
    // Typed endpoints powered by the OpenAPI-generated clients
    exportData: async () => {
      const data = await adminApi.exportData();
      return { data };
    },
    importData: async (params) => {
      await adminApi.importData(
        { exportData: params.data },
        ({ init }) => ({
          headers: {
            ...(init.headers as Record<string, string>),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(params.data),
        }),
      );
      return { data: undefined };
    },
    scanRealmClients: async (params) => {
      const data = await adminApi.scanRealmClients({ realm: params.realm });
      return { data };
    },
    listRealms: async () => {
      const data = await adminApi.listRealms();
      return { data };
    },
    getApplicationRoles: async (id) => {
      const data = await applicationApi.getApplicationRoles({ id: Number(id) });
      return { data };
    },
    findAllCategories: async () => {
      const data = await categoryApi.findAllCategories();
      return { data };
    },
    reorderCategories: async (params) => {
      await categoryApi.reorderCategories({
        categoryReorderRequest: params.data.map((item) => ({
          id: Number(item.id),
          sortOrder: item.sortOrder,
        })),
      });
      return { data: undefined };
    },
    reorderApplicationsInCategory: async (id, applicationIds) => {
      await categoryApi.reorderApplicationsInCategory({
        id: Number(id),
        requestBody: applicationIds.map(Number),
      });
      return { data: undefined };
    },
    moveApplication: async (id, params) => {
      await applicationApi.moveApplication({
        id: Number(id),
        moveApplicationRequest: {
          fromCategoryId: Number(params.fromCategoryId),
          toCategoryId: Number(params.toCategoryId),
          targetIndex: params.targetIndex,
        },
      });
      return { data: undefined };
    },
    findApplicationsByCategory: async (id) => {
      const data = await categoryApi.findApplicationsByCategory({
        id: Number(id),
      });
      return { data };
    },
  } as PortUrlDataProvider;
};
