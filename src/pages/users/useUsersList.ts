import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useApi } from "../../api/ApiContext";
import type { User } from "../../api/client";
import { useNotify } from "../../components/NotificationContext";
import type { CreateUserFormValues } from "./types";

export const useUsersList = (searchQuery: string) => {
  const { userApi, imageApi } = useApi();
  const notify = useNotify();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const usersQuery = useQuery({
    queryKey: ["users", { searchQuery }],
    queryFn: () =>
      userApi.getAllUsers({
        filter: searchQuery ? JSON.stringify({ q: searchQuery }) : undefined,
      }),
  });

  const currentUserQuery = useQuery({
    queryKey: ["users", "current"],
    queryFn: () => userApi.getCurrentUser(),
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: async (values: CreateUserFormValues) => {
      let imageFilename: string | null = null;
      if (
        values.image &&
        typeof values.image === "object" &&
        values.image.rawFile instanceof File
      ) {
        const uploaded = await imageApi.uploadImage({
          file: values.image.rawFile,
        });
        imageFilename = uploaded.filename ?? null;
      } else if (typeof values.image === "string" && values.image.trim()) {
        imageFilename = values.image.trim();
      }

      return userApi.createUser({
        user: {
          username: values.username,
          email: values.email || null,
          firstName: values.firstName || null,
          lastName: values.lastName || null,
          image: imageFilename,
        },
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      notify(t("notification.created"), { type: "success" });
      setShowCreateDialog(false);
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userApi.deleteUser({ id }),
    onSuccess: (_data, deletedId) => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      notify(t("custom.user_deleted"), { type: "info" });
      setUserToDelete(null);
      setSelectedUserId((current) => (current === deletedId ? null : current));
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
      setUserToDelete(null);
    },
  });

  return {
    users: usersQuery.data ?? [],
    currentUser: currentUserQuery.data,
    isLoading: usersQuery.isLoading,
    error: usersQuery.error,
    selectedUserId,
    setSelectedUserId,
    userToDelete,
    setUserToDelete,
    showCreateDialog,
    setShowCreateDialog,
    createMutation,
    deleteMutation,
  };
};
