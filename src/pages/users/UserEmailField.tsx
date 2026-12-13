import { Controller, type Control } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { TextField } from "@mui/material";
import type { UserFormValues } from "./types";

const EMAIL_PATTERN = /^(?:"(?:[^"\\\r\n]|\\.)+"|[^\s@"]+)@[^\s@]+\.[^\s@]+$/;

interface UserEmailFieldProps {
  control: Control<UserFormValues>;
  helperHint?: string;
}

export const UserEmailField = ({
  control,
  helperHint,
}: UserEmailFieldProps) => {
  const { t } = useTranslation();

  return (
    <Controller
      name="email"
      control={control}
      rules={{
        validate: (value) => {
          const trimmed = value.trim();
          if (!trimmed) {
            return t("validation.required");
          }
          if (!EMAIL_PATTERN.test(trimmed)) {
            return t("validation.email");
          }
          return true;
        },
      }}
      render={({ field, fieldState }) => (
        <TextField
          {...field}
          required
          fullWidth
          type="email"
          label={t("resources.users.fields.email")}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? helperHint}
          slotProps={{
            htmlInput: {
              autoComplete: "email",
              autoCorrect: "off",
              autoCapitalize: "none",
              spellCheck: false,
              enterKeyHint: "done",
            },
          }}
        />
      )}
    />
  );
};
