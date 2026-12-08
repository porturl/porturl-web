import { useTranslation } from "react-i18next";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import type { User } from "../../api/client";

interface DeleteUserDialogProps {
  user: User | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (user: User) => void;
}

export const DeleteUserDialog = ({
  user,
  isPending,
  onClose,
  onConfirm,
}: DeleteUserDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog
      open={Boolean(user)}
      onClose={isPending ? undefined : onClose}
      aria-labelledby="delete-user-dialog-title"
      aria-describedby="delete-user-dialog-description"
    >
      <DialogTitle id="delete-user-dialog-title">
        {t("custom.delete_user_title")}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="delete-user-dialog-description">
          {t("custom.delete_user_confirmation", {
            username: user?.username ?? "",
          })}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button type="button" onClick={onClose} disabled={isPending}>
          {t("custom.cancel")}
        </Button>
        <Button
          type="button"
          color="error"
          variant="contained"
          disabled={isPending}
          onClick={() => {
            if (user) {
              onConfirm(user);
            }
          }}
        >
          {t("action.delete")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
