import { useTranslation } from "react-i18next";
import {
  Controller,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";
import {
  Box,
  Button,
  FormControlLabel,
  IconButton,
  Radio,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ShieldIcon from "@mui/icons-material/Shield";
import type { ApplicationFormValues } from "./types";

const URL_INPUT_PROPS = {
  autoCorrect: "off",
  autoCapitalize: "none",
  spellCheck: false,
} as const;

export const ApplicationUrlsField = () => {
  const { t } = useTranslation();
  const { control, setValue } = useFormContext<ApplicationFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "urls",
  });

  const watchedUrls = useWatch({ control, name: "urls" }) ?? [];
  const realm = useWatch({ control, name: "realm" });
  const clientId = useWatch({ control, name: "clientId" });
  const hasSsoConfig = Boolean(realm && clientId);

  const isMultiMode =
    fields.length > 1 || Boolean(watchedUrls[0]?.label?.trim());

  const handleSetDefault = (selectedIndex: number) => {
    fields.forEach((_, idx) => {
      setValue(`urls.${idx}.isDefault`, idx === selectedIndex, {
        shouldDirty: true,
      });
    });
  };

  const handleAddUrl = () => {
    append({
      id: null,
      url: "",
      label: "",
      isDefault: fields.length === 0,
    });
  };

  const handleRemoveUrl = (removeIndex: number) => {
    if (fields.length <= 1) return;
    const removingDefault = Boolean(watchedUrls[removeIndex]?.isDefault);
    remove(removeIndex);
    if (removingDefault) {
      setValue("urls.0.isDefault", true, { shouldDirty: true });
    }
  };

  if (!isMultiMode && fields.length >= 1) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
        <Controller
          name="urls.0.url"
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
              slotProps={{ htmlInput: URL_INPUT_PROPS }}
            />
          )}
        />
        <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
          <Button
            type="button"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAddUrl}
          >
            {t("custom.add_url")}
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="fieldset"
      sx={{
        border: "none",
        p: 0,
        m: 0,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Typography component="legend" variant="subtitle2">
          {t("custom.application_urls")}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t("custom.application_urls_hint")}
        </Typography>
      </Box>

      {fields.map((item, index) => {
        const isDefault = Boolean(watchedUrls[index]?.isDefault);
        const defaultLabel = hasSsoConfig
          ? t("custom.default_url_sso")
          : t("custom.default_url");

        return (
          <Box
            key={item.id}
            sx={{
              p: 1.5,
              border: "1px solid",
              borderColor: isDefault ? "primary.main" : "divider",
              borderRadius: "10px",
              display: "flex",
              flexDirection: "column",
              gap: 1.25,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <FormControlLabel
                sx={{ m: 0 }}
                control={
                  <Radio
                    size="small"
                    checked={isDefault}
                    onChange={() => handleSetDefault(index)}
                    slotProps={{
                      input: {
                        "aria-label": t("custom.set_default_url_aria", {
                          index: index + 1,
                        }),
                      },
                    }}
                  />
                }
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: isDefault ? 600 : 400 }}
                    >
                      {isDefault ? defaultLabel : t("custom.set_as_default")}
                    </Typography>
                    {isDefault && hasSsoConfig && (
                      <ShieldIcon
                        sx={{ fontSize: 15, color: "primary.main" }}
                        aria-hidden="true"
                      />
                    )}
                  </Box>
                }
              />
              <Tooltip title={t("custom.remove_url")}>
                <span>
                  <IconButton
                    type="button"
                    size="small"
                    aria-label={t("custom.remove_url_aria", {
                      index: index + 1,
                    })}
                    disabled={fields.length <= 1}
                    onClick={() => handleRemoveUrl(index)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>

            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: 1.5,
              }}
            >
              <Controller
                name={`urls.${index}.url`}
                control={control}
                rules={{ required: t("validation.required") }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label={t("resources.applications.fields.url")}
                    type="url"
                    required
                    size="small"
                    sx={{ flex: 2 }}
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    slotProps={{ htmlInput: URL_INPUT_PROPS }}
                  />
                )}
              />
              <Controller
                name={`urls.${index}.label`}
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={t("custom.url_label")}
                    placeholder={t("custom.url_label_placeholder")}
                    size="small"
                    sx={{ flex: 1 }}
                  />
                )}
              />
            </Box>
          </Box>
        );
      })}

      <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
        <Button
          type="button"
          variant="outlined"
          size="small"
          startIcon={<AddIcon />}
          onClick={handleAddUrl}
        >
          {t("custom.add_url")}
        </Button>
      </Box>
    </Box>
  );
};
