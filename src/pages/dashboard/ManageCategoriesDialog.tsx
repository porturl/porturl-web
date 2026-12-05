import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useApi } from "../../api/ApiContext";
import { useNotify } from "../../components/NotificationContext";
import type { Application } from "../../api/client";

interface ManageCategoriesDialogProps {
  app: Application | null;
  currentCategoryIds: number[];
  onClose: () => void;
  onSaved: () => void;
}

const ManageCategoriesDialogContent = ({
  app,
  initialCategoryIds,
  onClose,
  onSaved,
}: {
  app: Application;
  initialCategoryIds: number[];
  onClose: () => void;
  onSaved: () => void;
}) => {
  const { t } = useTranslation();
  const { categoryApi, applicationApi } = useApi();
  const notify = useNotify();
  const [selectedIds, setSelectedIds] = useState<number[]>(initialCategoryIds);

  const { data: allCategories = [], isLoading } = useQuery({
    queryKey: ["categories", "picker", "includeEmpty"],
    queryFn: () => categoryApi.findAllCategories({ includeEmpty: true }),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!app.id) throw new Error("Missing application ID");
      return applicationApi.setApplicationCategories({
        id: app.id,
        requestBody: selectedIds,
      });
    },
    onSuccess: () => {
      notify(t("custom.categories_updated"), { type: "success" });
      onSaved();
      onClose();
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
    },
  });

  const toggleCategory = (categoryId: number) => {
    setSelectedIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  };

  return (
    <>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pr: 1.5,
        }}
      >
        <span>
          {t("custom.manage_categories")}
          {app.name ? ` — ${app.name}` : ""}
        </span>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t("custom.manage_categories_hint")}
        </Typography>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <FormGroup>
            {allCategories
              .filter((c) => c.id !== undefined)
              .map((cat) => {
                const catId = cat.id as number;
                return (
                  <FormControlLabel
                    key={catId}
                    control={
                      <Checkbox
                        checked={selectedIds.includes(catId)}
                        onChange={() => toggleCategory(catId)}
                      />
                    }
                    label={
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <span>{cat.name}</span>
                        {cat.isPersonal && (
                          <Chip
                            label={t("custom.personal_category")}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: "0.7rem" }}
                          />
                        )}
                      </Box>
                    }
                  />
                );
              })}
          </FormGroup>
        )}
        {selectedIds.length === 0 && (
          <Typography
            variant="caption"
            color="error"
            sx={{ display: "block", mt: 1 }}
          >
            {t("custom.select_at_least_one_category")}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t("custom.cancel")}</Button>
        <Button
          variant="contained"
          disabled={selectedIds.length === 0 || saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
        >
          {t("action.save")}
        </Button>
      </DialogActions>
    </>
  );
};

export const ManageCategoriesDialog = ({
  app,
  currentCategoryIds,
  onClose,
  onSaved,
}: ManageCategoriesDialogProps) => (
  <Dialog open={Boolean(app)} onClose={onClose} fullWidth maxWidth="xs">
    {app && (
      <ManageCategoriesDialogContent
        key={app.id}
        app={app}
        initialCategoryIds={currentCategoryIds}
        onClose={onClose}
        onSaved={onSaved}
      />
    )}
  </Dialog>
);
