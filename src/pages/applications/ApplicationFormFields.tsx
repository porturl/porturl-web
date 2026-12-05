import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import LanguageIcon from "@mui/icons-material/Language";
import ImageEditor from "../../components/ImageEditor";
import { IconPickerDialog } from "../../components/IconPickerDialog";
import { useApi } from "../../api/ApiContext";
import { useNotify } from "../../components/NotificationContext";
import type { Category, IconCatalogEntry } from "../../api/client";
import { KeycloakFields } from "./KeycloakFields";
import type { ApplicationFormValues } from "./types";

export const ApplicationFormFields = ({
  applicationId,
  existingIconUrl,
  categories,
  isLoadingCategories,
}: {
  applicationId?: number;
  existingIconUrl?: string;
  categories: Category[];
  isLoadingCategories: boolean;
}) => {
  const { t } = useTranslation();
  const { imageApi } = useApi();
  const notify = useNotify();
  const { control, setValue } = useFormContext<ApplicationFormValues>();

  const appName = useWatch({ control, name: "name" }) ?? "";
  const appUrl = useWatch({ control, name: "url" }) ?? "";

  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewOverrideUrl, setPreviewOverrideUrl] = useState<
    string | undefined
  >(undefined);
  const [debouncedName, setDebouncedName] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedName(appName.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [appName]);

  const { data: suggestions = [] } = useQuery({
    queryKey: ["iconSuggestions", debouncedName],
    queryFn: () => imageApi.searchIcons({ q: debouncedName, limit: 6 }),
    enabled: debouncedName.length >= 2,
    staleTime: 5 * 60 * 1000,
  });

  const fetchCatalogMutation = useMutation({
    mutationFn: (entry: IconCatalogEntry) => {
      if (!entry.reference) {
        return Promise.reject(new Error("Missing icon reference"));
      }
      return imageApi.fetchIconFromCatalog({
        iconFetchRequest: {
          reference: entry.reference,
          format: entry.defaultFormat ?? "png",
        },
      });
    },
    onSuccess: (res, entry) => {
      if (res.filename) {
        setValue("icon", res.filename, { shouldDirty: true });
        setPreviewOverrideUrl(res.url ?? entry.previewUrl);
        notify(t("custom.icon_fetched"), { type: "success" });
      }
    },
    onError: () => {
      notify(t("custom.icon_fetch_failed"), { type: "error" });
    },
  });

  const fetchFaviconMutation = useMutation({
    mutationFn: (targetUrl: string) =>
      imageApi.fetchFaviconFromUrl({
        faviconFetchRequest: { url: targetUrl },
      }),
    onSuccess: (res) => {
      if (res.filename) {
        setValue("icon", res.filename, { shouldDirty: true });
        setPreviewOverrideUrl(res.url);
        notify(t("custom.icon_fetched"), { type: "success" });
      }
    },
    onError: () => {
      notify(t("custom.favicon_not_found"), { type: "error" });
    },
  });

  const isFetchingIcon =
    fetchCatalogMutation.isPending || fetchFaviconMutation.isPending;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
      <Controller
        name="name"
        control={control}
        rules={{ required: t("validation.required") }}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label={t("resources.applications.fields.name")}
            required
            fullWidth
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="url"
        control={control}
        rules={{ required: t("validation.required") }}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label={t("resources.applications.fields.url")}
            type="url"
            required
            fullWidth
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
        <ImageEditor
          name="icon"
          control={control}
          label={t("resources.applications.fields.iconUrl")}
          existingIconUrl={existingIconUrl}
          previewOverrideUrl={previewOverrideUrl}
          isLoading={isFetchingIcon}
        />

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 1,
          }}
        >
          <Button
            variant="outlined"
            size="small"
            startIcon={<AutoAwesomeIcon />}
            disabled={isFetchingIcon}
            onClick={() => setPickerOpen(true)}
          >
            {t("custom.browse_icons")}
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<LanguageIcon />}
            disabled={isFetchingIcon || !appUrl.trim()}
            onClick={() => fetchFaviconMutation.mutate(appUrl.trim())}
          >
            {t("custom.fetch_from_url")}
          </Button>
        </Box>

        {debouncedName.length >= 2 && suggestions.length > 0 && (
          <Box sx={{ width: "100%", mt: 0.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mb: 0.75, textAlign: "center" }}
            >
              {t("custom.suggested_icons")}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 0.75,
              }}
            >
              {suggestions.map((entry) => (
                <Chip
                  key={entry.reference ?? entry.name}
                  variant="outlined"
                  size="small"
                  disabled={isFetchingIcon}
                  onClick={() => fetchCatalogMutation.mutate(entry)}
                  icon={
                    entry.previewUrl ? (
                      <Box
                        component="img"
                        src={entry.previewUrl}
                        alt=""
                        sx={{
                          width: 18,
                          height: 18,
                          objectFit: "contain",
                          ml: 0.75,
                        }}
                      />
                    ) : undefined
                  }
                  label={entry.name ?? entry.reference}
                  sx={{ cursor: "pointer" }}
                />
              ))}
            </Box>
          </Box>
        )}
      </Box>

      {pickerOpen && (
        <IconPickerDialog
          open
          initialQuery={appName}
          onSelect={(entry) => {
            setPickerOpen(false);
            fetchCatalogMutation.mutate(entry);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      <KeycloakFields applicationId={applicationId} />

      <Controller
        name="categories"
        control={control}
        render={({ field }) => (
          <Autocomplete
            multiple
            options={categories}
            value={field.value}
            loading={isLoadingCategories}
            getOptionLabel={(option) => option.name || ""}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            onChange={(_event, newValue) => field.onChange(newValue)}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("resources.applications.fields.categories")}
                fullWidth
              />
            )}
          />
        )}
      />
    </Box>
  );
};
