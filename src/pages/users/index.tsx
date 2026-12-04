import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { useAuth } from "react-oidc-context";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Fab,
  TextField,
  useMediaQuery,
  type Theme,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import { useHeader } from "../../components/HeaderContext";
import { useNotify } from "../../components/NotificationContext";
import { useApi } from "../../api/ApiContext";
import type { User } from "../../api/client";
import { UserFormFields } from "./UserFormFields";
import { UserMobileList } from "./UserMobileList";
import { UserTable } from "./UserTable";
import { useUsersList } from "./useUsersList";
import type { UserFormValues } from "./types";

export const UserList = () => {
  const isSmall = useMediaQuery((theme: Theme) => theme.breakpoints.down("md"));
  const { t } = useTranslation();
  const navigate = useNavigate();
  const auth = useAuth();

  const { searchQuery } = useHeader({
    title: t("pages.users"),
    actions: null,
    showSearch: true,
  });

  const {
    users,
    total,
    isLoading,
    error,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    orderBy,
    order,
    handleSort,
    userToDelete,
    setUserToDelete,
    deleteMutation,
  } = useUsersList(searchQuery);

  const currentUserSub = auth.user?.profile.sub;
  const canDelete = (user: User) =>
    user.id !== undefined &&
    (!currentUserSub || user.providerUserId !== currentUserSub);

  const handleRowsPerPageChange = (nextSize: number) => {
    setRowsPerPage(nextSize);
    setPage(0);
  };

  return (
    <Box sx={{ p: 2, pb: 10, position: "relative", minHeight: "80vh" }}>
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">
          {error instanceof Error ? error.message : String(error)}
        </Alert>
      ) : isSmall ? (
        <UserMobileList
          users={users}
          total={total}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={setPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          onRowClick={(id) => navigate(`/users/${id}`)}
          canDelete={canDelete}
          onDeleteClick={setUserToDelete}
        />
      ) : (
        <UserTable
          users={users}
          total={total}
          page={page}
          rowsPerPage={rowsPerPage}
          orderBy={orderBy}
          order={order}
          onSort={handleSort}
          onPageChange={setPage}
          onRowsPerPageChange={handleRowsPerPageChange}
          onRowClick={(id) => navigate(`/users/${id}`)}
          canDelete={canDelete}
          onDeleteClick={setUserToDelete}
        />
      )}

      <Fab
        color="primary"
        aria-label={t("custom.create_user")}
        onClick={() => navigate("/users/create")}
        sx={{
          position: "fixed",
          bottom: 16,
          right: 16,
        }}
      >
        <AddIcon />
      </Fab>

      <Dialog
        open={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
      >
        <DialogTitle>{t("action.delete")}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t("custom.delete_user_confirm")}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserToDelete(null)}>
            {t("custom.cancel")}
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (userToDelete?.id !== undefined) {
                deleteMutation.mutate(userToDelete.id);
              }
            }}
          >
            {t("action.delete")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export const UserEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { userApi } = useApi();
  const notify = useNotify();
  const queryClient = useQueryClient();

  const userId = Number(id);

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["users", userId],
    queryFn: () => userApi.getUserById({ id: userId }),
    enabled: Number.isFinite(userId),
  });

  useHeader({
    title: user?.username
      ? `${t("resources.users.name", { count: 1 })} "${user.username}"`
      : t("resources.users.name", { count: 1 }),
    showSearch: false,
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<UserFormValues>({
    defaultValues: { username: "", email: "" },
  });

  useEffect(() => {
    if (user) {
      reset({
        username: user.username ?? "",
        email: user.email ?? "",
      });
    }
  }, [user, reset]);

  const mutation = useMutation({
    mutationFn: (values: UserFormValues) =>
      userApi.updateUser({
        id: userId,
        user: {
          id: userId,
          username: values.username,
          email: values.email || null,
          providerUserId: user?.providerUserId ?? null,
          image: user?.image ?? null,
        },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      notify(t("notification.updated"), { type: "success" });
      navigate("/users");
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
    },
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/users")}
        >
          {t("custom.back")}
        </Button>
      </Box>

      <Card sx={{ maxWidth: 600 }}>
        <CardContent>
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error">
              {error instanceof Error ? error.message : String(error)}
            </Alert>
          ) : (
            <form onSubmit={handleSubmit((values) => mutation.mutate(values))}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <TextField
                  label={t("resources.users.fields.id")}
                  value={user?.id ?? ""}
                  disabled
                  fullWidth
                />
                <UserFormFields control={control} />
                <TextField
                  label={t("resources.users.fields.providerUserId")}
                  value={user?.providerUserId ?? ""}
                  disabled
                  fullWidth
                />
                <Box sx={{ display: "flex", gap: 1, pt: 1 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || mutation.isPending}
                  >
                    {t("action.save")}
                  </Button>
                  <Button onClick={() => navigate("/users")}>
                    {t("custom.cancel")}
                  </Button>
                </Box>
              </Box>
            </form>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export const UserCreate = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { userApi } = useApi();
  const notify = useNotify();
  const queryClient = useQueryClient();

  useHeader({
    title: t("custom.create_user"),
    showSearch: false,
  });

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<UserFormValues>({
    defaultValues: { username: "", email: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: UserFormValues) =>
      userApi.createUser({
        user: {
          username: values.username,
          email: values.email || null,
        },
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      notify(t("notification.created"), { type: "success" });
      navigate("/users");
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
    },
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/users")}
        >
          {t("custom.back")}
        </Button>
      </Box>

      <Card sx={{ maxWidth: 600 }}>
        <CardContent>
          <form onSubmit={handleSubmit((values) => mutation.mutate(values))}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <UserFormFields control={control} />
              <Box sx={{ display: "flex", gap: 1, pt: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting || mutation.isPending}
                >
                  {t("action.save")}
                </Button>
                <Button onClick={() => navigate("/users")}>
                  {t("custom.cancel")}
                </Button>
              </Box>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};
