import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useApi } from "../../api/ApiContext";
import { useNotify } from "../../components/NotificationContext";
import type { User } from "../../api/client";
import type { SortField, SortOrder } from "./types";

const parseContentRangeTotal = (
  header: string | null,
  fallbackLength: number,
): number => {
  if (!header) return fallbackLength;
  const slashIndex = header.lastIndexOf("/");
  if (slashIndex === -1) return fallbackLength;
  const parsed = Number.parseInt(header.slice(slashIndex + 1), 10);
  return Number.isFinite(parsed) ? parsed : fallbackLength;
};

export const useUsersList = (searchQuery: string) => {
  const { userApi } = useApi();
  const notify = useNotify();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [pageState, setPageState] = useState({ query: searchQuery, page: 0 });
  const page = pageState.query === searchQuery ? pageState.page : 0;
  const setPage = (nextPage: number) =>
    setPageState({ query: searchQuery, page: nextPage });

  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState<SortField>("id");
  const [order, setOrder] = useState<SortOrder>("asc");
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["users", { page, rowsPerPage, orderBy, order, searchQuery }],
    queryFn: async () => {
      const response = await userApi.getAllUsersRaw({
        page,
        size: rowsPerPage,
        sort: [`${orderBy},${order.toUpperCase()}`],
        filter: searchQuery ? JSON.stringify({ q: searchQuery }) : undefined,
      });
      const users = await response.value();
      const total = parseContentRangeTotal(
        response.raw.headers.get("Content-Range"),
        users.length,
      );
      return { users, total };
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => userApi.deleteUser({ id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      notify(t("custom.user_deleted"), { type: "info" });
      setUserToDelete(null);
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
      setUserToDelete(null);
    },
  });

  const handleSort = (field: SortField) => {
    if (orderBy === field) {
      setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setOrderBy(field);
      setOrder("asc");
    }
  };

  return {
    users: data?.users ?? [],
    total: data?.total ?? 0,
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
  };
};
