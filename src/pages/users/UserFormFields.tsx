import { useTranslation } from "react-i18next";
import { Controller, type Control } from "react-hook-form";
import { TextField } from "@mui/material";
import type { UserFormValues } from "./types";

export const UserFormFields = ({
  control,
}: {
  control: Control<UserFormValues>;
}) => {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        name="username"
        control={control}
        rules={{
          required: t("validation.required"),
          minLength: {
            value: 3,
            message: t("validation.minLength", { min: 3 }),
          },
        }}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label={t("resources.users.fields.username")}
            required
            fullWidth
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="email"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label={t("resources.users.fields.email")}
            type="email"
            fullWidth
          />
        )}
      />
    </>
  );
};
