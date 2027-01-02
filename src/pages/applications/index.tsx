import { useCallback, useEffect } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useApi } from "../../api/ApiContext";
import { useNotify } from "../../components/NotificationContext";
import type {
  Application,
  ApplicationCreateRequest,
  ApplicationUpdateRequest,
  ApplicationUrl,
} from "../../api/client";
import type { DashboardOutletContext } from "../dashboard/types";
import { ApplicationFormFields } from "./ApplicationFormFields";
import type { ApplicationFormValues, ApplicationUrlFormItem } from "./types";

const DEFAULT_URL_ITEM: ApplicationUrlFormItem = {
  id: null,
  url: "",
  label: "",
  isDefault: true,
};

const DEFAULT_VALUES: ApplicationFormValues = {
  name: "",
  urls: [{ ...DEFAULT_URL_ITEM }],
  icon: undefined,
  realm: null,
  clientId: null,
  availableRoles: [],
  categories: [],
};

const mapAppToUrlItems = (app: Application): ApplicationUrlFormItem[] => {
  if (app.urls && app.urls.length > 0) {
    const items = app.urls.map((entry) => ({
      id: entry.id ?? null,
      url: entry.url ?? "",
      label: entry.label ?? "",
      isDefault: Boolean(entry.isDefault),
    }));
    if (!items.some((item) => item.isDefault)) {
      items[0].isDefault = true;
    }
    return items;
  }
  return [
    {
      id: null,
      url: app.url ?? "",
      label: "",
      isDefault: true,
    },
  ];
};

const normalizeUrlPayload = (
  items: ApplicationUrlFormItem[],
): { defaultUrl: string; urls: ApplicationUrl[] } => {
  const valid = items
    .map((item) => ({
      id: item.id ?? null,
      url: item.url.trim(),
      label: item.label.trim() || null,
      isDefault: Boolean(item.isDefault),
    }))
    .filter((item) => item.url.length > 0);

  if (valid.length === 0) {
    return { defaultUrl: "", urls: [] };
  }

  let defaultIndex = valid.findIndex((item) => item.isDefault);
  if (defaultIndex === -1) {
    defaultIndex = 0;
  }

  const urls: ApplicationUrl[] = valid.map((item, idx) => ({
    id: item.id,
    url: item.url,
    label: item.label,
    isDefault: idx === defaultIndex,
    sortOrder: idx,
  }));

  return {
    defaultUrl: urls[defaultIndex].url,
    urls,
  };
};

const useIconUploadResolver = () => {
  const { imageApi } = useApi();

  return useCallback(
    async (
      icon: ApplicationFormValues["icon"],
    ): Promise<string | undefined> => {
      if (icon && typeof icon === "object" && icon.rawFile instanceof File) {
        const uploaded = await imageApi.uploadImage({ file: icon.rawFile });
        return uploaded.filename;
      }
      return typeof icon === "string" ? icon : undefined;
    },
    [imageApi],
  );
};

export const ApplicationEdit = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { refetch } = useOutletContext<DashboardOutletContext>();
  const { applicationApi, categoryApi } = useApi();
  const resolveIcon = useIconUploadResolver();
  const notify = useNotify();
  const queryClient = useQueryClient();

  const applicationId = Number(id);

  const { data: application, isLoading: isLoadingApp } = useQuery({
    queryKey: ["applications", applicationId],
    queryFn: () => applicationApi.findOneApplication({ id: applicationId }),
    enabled: Number.isFinite(applicationId),
  });

  const { data: allCategories = [], isLoading: isLoadingCategories } = useQuery(
    {
      queryKey: ["categories", "global"],
      queryFn: () => categoryApi.findAllCategories({ includeEmpty: true }),
    },
  );
  const categories = allCategories.filter((c) => !c.isPersonal);

  const methods = useForm<ApplicationFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (application) {
      methods.reset({
        name: application.name ?? "",
        urls: mapAppToUrlItems(application),
        icon: application.icon,
        realm: application.realm ?? null,
        clientId: application.clientId ?? null,
        availableRoles: [],
        categories: application.categories ?? [],
      });
    }
  }, [application, methods]);

  const handleClose = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const mutation = useMutation({
    mutationFn: async (values: ApplicationFormValues) => {
      const iconFilename = await resolveIcon(values.icon);
      const { defaultUrl, urls } = normalizeUrlPayload(values.urls);
      const request: ApplicationUpdateRequest = {
        name: values.name,
        url: defaultUrl,
        urls,
        icon: iconFilename,
        categories: values.categories.map((c) => ({ id: c.id })),
        availableRoles: values.availableRoles,
        clientId: values.clientId,
        realm: values.realm,
      };
      return applicationApi.updateApplication({
        id: applicationId,
        applicationUpdateRequest: request,
      });
    },
    onSuccess: (updated: Application) => {
      void queryClient.invalidateQueries({ queryKey: ["applications"] });
      notify(t("notification.updated"), { type: "success" });
      const newCategoryIds =
        updated.categories
          ?.map((c) => c.id)
          .filter((cid): cid is number => cid !== undefined) ?? [];
      refetch(updated.id, newCategoryIds);
      handleClose();
    },
    onError: (error: Error) => {
      notify(`Error: ${error.message}`, { type: "error" });
    },
  });

  return (
    <Dialog open={true} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          m: 0,
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>
          {t("resources.applications.name", { count: 1 })}{" "}
          {application?.name ? `"${application.name}"` : ""}
        </span>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <FormProvider {...methods}>
        <form
          onSubmit={methods.handleSubmit((values) => mutation.mutate(values))}
        >
          <DialogContent>
            {isLoadingApp ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <ApplicationFormFields
                applicationId={applicationId}
                existingIconUrl={application?.iconUrl}
                categories={categories}
                isLoadingCategories={isLoadingCategories}
              />
            )}
          </DialogContent>
          <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={
                isLoadingApp ||
                methods.formState.isSubmitting ||
                mutation.isPending
              }
            >
              {t("action.save")}
            </Button>
            <Button onClick={handleClose}>{t("custom.cancel")}</Button>
          </DialogActions>
        </form>
      </FormProvider>
    </Dialog>
  );
};

export const ApplicationCreate = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { refetch } = useOutletContext<DashboardOutletContext>();
  const { applicationApi, categoryApi } = useApi();
  const resolveIcon = useIconUploadResolver();
  const notify = useNotify();
  const queryClient = useQueryClient();

  const { data: allCategories = [], isLoading: isLoadingCategories } = useQuery(
    {
      queryKey: ["categories", "global"],
      queryFn: () => categoryApi.findAllCategories({ includeEmpty: true }),
    },
  );
  const categories = allCategories.filter((c) => !c.isPersonal);

  const methods = useForm<ApplicationFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const handleClose = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const mutation = useMutation({
    mutationFn: async (values: ApplicationFormValues) => {
      const iconFilename = await resolveIcon(values.icon);
      const { defaultUrl, urls } = normalizeUrlPayload(values.urls);
      const request: ApplicationCreateRequest = {
        name: values.name,
        url: defaultUrl,
        urls,
        icon: iconFilename,
        categories: values.categories.map((c) => ({ id: c.id })),
        roles: values.availableRoles,
        clientId: values.clientId,
        realm: values.realm,
      };
      return applicationApi.createApplication({
        applicationCreateRequest: request,
      });
    },
    onSuccess: (created: Application) => {
      void queryClient.invalidateQueries({ queryKey: ["applications"] });
      notify(t("notification.created"), { type: "success" });
      const newCategoryIds =
        created.categories
          ?.map((c) => c.id)
          .filter((cid): cid is number => cid !== undefined) ?? [];
      refetch(created.id, newCategoryIds);
      handleClose();
    },
    onError: (error: Error) => {
      notify(`Error: ${error.message}`, { type: "error" });
    },
  });

  return (
    <Dialog open={true} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          m: 0,
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>{t("custom.create_application")}</span>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <FormProvider {...methods}>
        <form
          onSubmit={methods.handleSubmit((values) => mutation.mutate(values))}
        >
          <DialogContent>
            <ApplicationFormFields
              categories={categories}
              isLoadingCategories={isLoadingCategories}
            />
          </DialogContent>
          <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={methods.formState.isSubmitting || mutation.isPending}
            >
              {t("action.save")}
            </Button>
            <Button onClick={handleClose}>{t("custom.cancel")}</Button>
          </DialogActions>
        </form>
      </FormProvider>
    </Dialog>
  );
};
