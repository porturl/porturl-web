import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import type { CreateUserFormValues } from "./types";

interface CreateUserDialogProps {
  open: boolean;
  isPending: boolean;
  onClose: () => void;
  onCreate: (values: CreateUserFormValues) => void;
}

export const CreateUserDialog = ({
  open,
  isPending,
  onClose,
  onCreate,
}: CreateUserDialogProps) => {
  const { t } = useTranslation();

  const { control, handleSubmit, reset } = useForm<CreateUserFormValues>({
    defaultValues: { username: "", email: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  useEffect(() => {
    if (!open) {
      reset({ username: "", email: "" });
    }
  }, [open, reset]);

  const submitForm = handleSubmit((values) => {
    onCreate({
      username: values.username.trim(),
      email: values.email.trim(),
    });
  });

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="create-user-dialog-title"
    >
      <form onSubmit={submitForm} noValidate>
        <DialogTitle id="create-user-dialog-title">
          {t("custom.create_user")}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <Controller
              name="username"
              control={control}
              rules={{
                validate: (value) => {
                  const trimmed = value.trim();
                  if (!trimmed) {
                    return t("validation.required");
                  }
                  if (trimmed.length < 3) {
                    return t("validation.minLength", { min: 3 });
                  }
                  return true;
                },
              }}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  autoFocus
                  required
                  fullWidth
                  label={t("resources.users.fields.username")}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    htmlInput: {
                      autoComplete: "username",
                      autoCorrect: "off",
                      autoCapitalize: "none",
                      spellCheck: false,
                      enterKeyHint: "next",
                    },
                  }}
                />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  type="email"
                  label={t("custom.user_email_optional")}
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
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button type="button" onClick={onClose} disabled={isPending}>
            {t("custom.cancel")}
          </Button>
          <Button type="submit" variant="contained" disabled={isPending}>
            {t("action.save")}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
