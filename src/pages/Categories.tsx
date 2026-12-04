import { useCallback, useEffect } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useApi } from "../api/ApiContext";
import { useNotify } from "../components/NotificationContext";
import type {
  Category,
  CategoryApplicationSortModeEnum,
} from "../api/client";
import type { DashboardOutletContext } from "./dashboard/types";

interface CategoryFormValues {
  name: string;
  applicationSortMode: CategoryApplicationSortModeEnum;
  description: string;
}

const CategoryFormFields = ({
  control,
}: {
  control: ReturnType<typeof useForm<CategoryFormValues>>["control"];
}) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
      <Controller
        name="name"
        control={control}
        rules={{ required: t("validation.required") }}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label={t("resources.categories.fields.name")}
            required
            fullWidth
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="applicationSortMode"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth>
            <InputLabel id="category-sort-mode-label">
              {t("resources.categories.fields.applicationSortMode")}
            </InputLabel>
            <Select
              {...field}
              labelId="category-sort-mode-label"
              label={t("resources.categories.fields.applicationSortMode")}
            >
              <MenuItem value="ALPHABETICAL">
                {t("custom.alphabetical")}
              </MenuItem>
              <MenuItem value="CUSTOM">{t("custom.custom")}</MenuItem>
            </Select>
          </FormControl>
        )}
      />

      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label={t("resources.categories.fields.description")}
            multiline
            minRows={2}
            fullWidth
          />
        )}
      />
    </Box>
  );
};

export const CategoryEdit = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { refetch } = useOutletContext<DashboardOutletContext>();
  const { categoryApi } = useApi();
  const notify = useNotify();
  const queryClient = useQueryClient();

  const categoryId = Number(id);

  const { data: category, isLoading } = useQuery({
    queryKey: ["categories", categoryId],
    queryFn: () => categoryApi.findCategoryById({ id: categoryId }),
    enabled: Number.isFinite(categoryId),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<CategoryFormValues>({
    defaultValues: {
      name: "",
      applicationSortMode: "ALPHABETICAL",
      description: "",
    },
  });

  useEffect(() => {
    if (category) {
      reset({
        name: category.name ?? "",
        applicationSortMode: category.applicationSortMode ?? "ALPHABETICAL",
        description: category.description ?? "",
      });
    }
  }, [category, reset]);

  const handleClose = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const mutation = useMutation({
    mutationFn: (values: CategoryFormValues) =>
      categoryApi.updateCategory({
        id: categoryId,
        category: {
          ...category,
          id: categoryId,
          name: values.name,
          applicationSortMode: values.applicationSortMode,
          description: values.description,
        },
      }),
    onSuccess: (updated: Category) => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      notify(t("notification.updated"), { type: "success" });
      refetch(undefined, undefined, updated.id, updated.name);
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
          {t("resources.categories.name", { count: 1 })}{" "}
          {category?.name ? `"${category.name}"` : ""}
        </span>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <form onSubmit={handleSubmit((values) => mutation.mutate(values))}>
        <DialogContent>
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <CategoryFormFields control={control} />
          )}
        </DialogContent>
        <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading || isSubmitting || mutation.isPending}
          >
            {t("action.save")}
          </Button>
          <Button onClick={handleClose}>{t("custom.cancel")}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export const CategoryCreate = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { refetch } = useOutletContext<DashboardOutletContext>();
  const { categoryApi } = useApi();
  const notify = useNotify();
  const queryClient = useQueryClient();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<CategoryFormValues>({
    defaultValues: {
      name: "",
      applicationSortMode: "ALPHABETICAL",
      description: "",
    },
  });

  const handleClose = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const mutation = useMutation({
    mutationFn: (values: CategoryFormValues) =>
      categoryApi.addCategory({
        category: {
          name: values.name,
          applicationSortMode: values.applicationSortMode,
          description: values.description,
        },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      notify(t("notification.created"), { type: "success" });
      refetch();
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
        <span>{t("custom.create_category")}</span>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <form onSubmit={handleSubmit((values) => mutation.mutate(values))}>
        <DialogContent>
          <CategoryFormFields control={control} />
        </DialogContent>
        <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || mutation.isPending}
          >
            {t("action.save")}
          </Button>
          <Button onClick={handleClose}>{t("custom.cancel")}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
