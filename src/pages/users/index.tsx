import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { useAuth } from "react-oidc-context";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Fab,
  Typography,
  useMediaQuery,
  type Theme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useHeader } from "../../components/HeaderContext";
import { APP_BAR_HEIGHT } from "../../components/Layout.styles";
import type { User } from "../../api/client";
import { CreateUserDialog } from "./CreateUserDialog";
import { DeleteUserDialog } from "./DeleteUserDialog";
import { UserDetailContent } from "./UserDetailContent";
import { UserListItem } from "./UserListItem";
import { useUsersList } from "./useUsersList";

export const UserList = () => {
  const isExpanded = useMediaQuery((theme: Theme) =>
    theme.breakpoints.up("md"),
  );
  const { t } = useTranslation();
  const navigate = useNavigate();
  const auth = useAuth();
  const queryClient = useQueryClient();

  const handleRefresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["users"] });
    void queryClient.invalidateQueries({
      queryKey: ["applications", "withRoles"],
    });
  }, [queryClient]);

  const { searchQuery } = useHeader({
    title: t("custom.manage_users"),
    actions: null,
    showSearch: true,
    onRefresh: handleRefresh,
  });

  const {
    users,
    currentUser,
    isLoading,
    error,
    selectedUserId,
    setSelectedUserId,
    userToDelete,
    setUserToDelete,
    showCreateDialog,
    setShowCreateDialog,
    createMutation,
    deleteMutation,
  } = useUsersList(searchQuery);

  const currentUserSub = auth.user?.profile.sub;
  const isCurrentUser = (user: User): boolean => {
    if (currentUser?.id !== undefined && user.id !== undefined) {
      return user.id === currentUser.id;
    }
    if (currentUserSub && user.providerUserId) {
      return user.providerUserId === currentUserSub;
    }
    return false;
  };

  const selectedUser =
    selectedUserId !== null
      ? users.find((user) => user.id === selectedUserId)
      : undefined;

  const renderUserList = () => {
    if (isLoading) {
      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            py: 6,
          }}
        >
          <CircularProgress />
        </Box>
      );
    }

    if (error) {
      return (
        <Alert severity="error">
          {error instanceof Error ? error.message : String(error)}
        </Alert>
      );
    }

    if (users.length === 0) {
      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            py: 6,
          }}
        >
          <Typography variant="body1" color="text.secondary">
            {t("custom.no_users_found")}
          </Typography>
        </Box>
      );
    }

    return (
      <Box
        component="ul"
        role="list"
        sx={{
          listStyle: "none",
          m: 0,
          p: 0,
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        {users.map((user) => {
          const isCurrent = isCurrentUser(user);
          const isSelected = isExpanded && user.id === selectedUserId;

          return (
            <Box component="li" key={user.id ?? user.username}>
              <UserListItem
                user={user}
                isCurrent={isCurrent}
                isSelected={isSelected}
                onSelect={() => {
                  if (user.id === undefined) return;
                  if (isExpanded) {
                    setSelectedUserId(user.id);
                  } else {
                    navigate(`/users/${user.id}`);
                  }
                }}
                onDelete={() => setUserToDelete(user)}
              />
            </Box>
          );
        })}
      </Box>
    );
  };

  return (
    <Box
      sx={
        isExpanded
          ? {
              display: "flex",
              height: `calc(100dvh - ${APP_BAR_HEIGHT}px)`,
              overflow: "hidden",
              position: "relative",
            }
          : {
              p: 2,
              pb: 10,
              minHeight: `calc(100dvh - ${APP_BAR_HEIGHT}px)`,
              position: "relative",
            }
      }
    >
      {isExpanded ? (
        <>
          <Box
            sx={{
              flex: "0 0 40%",
              minWidth: 280,
              maxWidth: 460,
              height: "100%",
              overflowY: "auto",
              p: 2,
              pb: 10,
            }}
          >
            {renderUserList()}
          </Box>

          <Divider orientation="vertical" flexItem />

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              height: "100%",
              overflowY: "auto",
              p: 3,
              pb: 10,
            }}
          >
            {selectedUserId !== null ? (
              <Box sx={{ maxWidth: 840, mx: "auto" }}>
                <UserDetailContent
                  key={selectedUserId}
                  userId={selectedUserId}
                  initialUser={selectedUser}
                />
              </Box>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <Typography variant="body1" color="text.secondary">
                  {t("custom.select_user_hint")}
                </Typography>
              </Box>
            )}
          </Box>
        </>
      ) : (
        renderUserList()
      )}

      <Fab
        color="primary"
        aria-label={t("custom.create_user")}
        onClick={() => setShowCreateDialog(true)}
        sx={{
          position: "fixed",
          bottom: 24,
          right: 24,
        }}
      >
        <AddIcon />
      </Fab>

      <CreateUserDialog
        open={showCreateDialog}
        isPending={createMutation.isPending}
        onClose={() => setShowCreateDialog(false)}
        onCreate={(values) => createMutation.mutate(values)}
      />

      <DeleteUserDialog
        user={userToDelete}
        isPending={deleteMutation.isPending}
        onClose={() => setUserToDelete(null)}
        onConfirm={(user) => {
          if (user.id !== undefined) {
            deleteMutation.mutate(user.id);
          }
        }}
      />
    </Box>
  );
};

export const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useHeader({
    title: t("custom.user_permissions"),
    actions: null,
    showSearch: false,
  });

  const userId = Number(id);
  const isValidId = Number.isSafeInteger(userId) && userId >= 0;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 840, mx: "auto" }}>
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/users")}
        >
          {t("custom.back")}
        </Button>
      </Box>

      {isValidId ? (
        <UserDetailContent key={userId} userId={userId} />
      ) : (
        <Alert severity="error">{t("custom.invalid_user_id")}</Alert>
      )}
    </Box>
  );
};
