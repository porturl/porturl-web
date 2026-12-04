import { useTranslation } from "react-i18next";
import { Controller, useFormContext } from "react-hook-form";
import { Autocomplete, Box, TextField } from "@mui/material";
import ImageEditor from "../../components/ImageEditor";
import type { Category } from "../../api/client";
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
  const { control } = useFormContext<ApplicationFormValues>();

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

      <ImageEditor
        name="icon"
        control={control}
        label={t("resources.applications.fields.iconUrl")}
        existingIconUrl={existingIconUrl}
      />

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
