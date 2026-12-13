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
import type { User } from "../../api/client";
import ImageEditor from "../../components/ImageEditor";
import { getUserInitials } from "../../utils/userDisplay";
import type { EditUserFormValues } from "./types";

interface EditUserDialogProps {
  open: boolean;
  user: User | null | undefined;
  isPending: boolean;
  onClose: () => void;
  onSave: (values: EditUserFormValues) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EditUserDialog = ({
  open,
  user,
  isPending,
  onClose,
  onSave,
}: EditUserDialogProps) => {
  const { t } = useTranslation();

  const { control, handleSubmit, reset } = useForm<EditUserFormValues>({
    defaultValues: {
      username: user?.username ?? "",
      email: user?.email ?? "",
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      image: user?.image ?? undefined,
    },
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  useEffect(() => {
    if (open && user) {
      reset({
        username: user.username ?? "",
        email: user.email ?? "",
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        image: user.image ?? undefined,
      });
    }
  }, [open, user, reset]);

  const submitForm = handleSubmit((values) => {
    onSave({
      username: values.username.trim(),
      email: values.email.trim(),
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      image: values.image,
    });
  });

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="edit-user-dialog-title"
    >
      <form onSubmit={submitForm} noValidate>
        <DialogTitle id="edit-user-dialog-title">
          {t("custom.edit_user")}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <ImageEditor
              name="image"
              control={control}
              label={t("custom.profile_picture")}
              dialogTitle={t("custom.edit_profile_picture")}
              filename="avatar.png"
              existingIconUrl={user?.imageUrl ?? undefined}
              fallbackText={getUserInitials(user) || undefined}
              objectFit="cover"
              allowRemove
              size={96}
              isLoading={isPending}
            />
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
              name="firstName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={t("custom.user_first_name_optional")}
                  slotProps={{
                    htmlInput: {
                      autoComplete: "given-name",
                      enterKeyHint: "next",
                    },
                  }}
                />
              )}
            />
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={t("custom.user_last_name_optional")}
                  slotProps={{
                    htmlInput: {
                      autoComplete: "family-name",
                      enterKeyHint: "next",
                    },
                  }}
                />
              )}
            />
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
                  helperText={fieldState.error?.message}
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
