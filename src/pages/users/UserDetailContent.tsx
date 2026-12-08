import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert, Box, Chip, CircularProgress, Typography } from "@mui/material";
import { useApi } from "../../api/ApiContext";
import type { Application, User } from "../../api/client";
import { useNotify } from "../../components/NotificationContext";
import { AppPermissionCard } from "./AppPermissionCard";
import { UserAvatar } from "./UserAvatar";
import { getAccessRoleName, hasAppAccess, hasAppRole } from "./permissions";

interface UserDetailContentProps {
  userId: number;
  initialUser?: User;
}

interface RoleMutationVariables {
  applicationId: number;
  role: string;
  assign: boolean;
}

export const UserDetailContent = ({
  userId,
  initialUser,
}: UserDetailContentProps) => {
  const { t } = useTranslation();
  const { userApi, applicationApi } = useApi();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(new Set());

  const userQuery = useQuery({
    queryKey: ["users", userId],
    queryFn: () => userApi.getUserById({ id: userId }),
    initialData: initialUser,
    enabled: Number.isFinite(userId),
  });

  const userRolesQuery = useQuery({
    queryKey: ["users", userId, "roles"],
    queryFn: () => userApi.getUserRoles({ id: userId }),
    enabled: Number.isFinite(userId),
  });

  const appsQuery = useQuery({
    queryKey: ["applications", "withRoles"],
    queryFn: () => applicationApi.getVisibleApplications(),
  });

  const roleMutation = useMutation({
    mutationFn: async ({
      applicationId,
      role,
      assign,
    }: RoleMutationVariables) => {
      if (assign) {
        await applicationApi.assignRoleToUser({ applicationId, userId, role });
      } else {
        await applicationApi.removeRoleFromUser({
          applicationId,
          userId,
          role,
        });
      }
    },
    onMutate: ({ applicationId, role }) => {
      const key = `${applicationId}:${role}`;
      setPendingKeys((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });
      return { key };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["users", userId, "roles"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["users", "current", "roles"],
      });
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
    },
    onSettled: (_data, _error, _variables, context) => {
      if (!context) return;
      setPendingKeys((prev) => {
        const next = new Set(prev);
        next.delete(context.key);
        return next;
      });
    },
  });

  const isLoading =
    (!userQuery.data && userQuery.isLoading) ||
    userRolesQuery.isLoading ||
    appsQuery.isLoading;

  const error = userQuery.error || userRolesQuery.error || appsQuery.error;

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 240,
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

  const user = userQuery.data;
  const userRoles = userRolesQuery.data ?? [];
  const allApplications = appsQuery.data ?? [];

  const toggleRole = (app: Application, role: string, checked: boolean) => {
    if (app.id === undefined) return;
    roleMutation.mutate({ applicationId: app.id, role, assign: checked });
  };

  const toggleAccess = (app: Application, checked: boolean) => {
    if (app.id === undefined) return;
    roleMutation.mutate({
      applicationId: app.id,
      role: getAccessRoleName(app),
      assign: checked,
    });
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <UserAvatar user={user} size={80} />
        <Typography variant="h5" component="h2" sx={{ mt: 2 }}>
          {user?.username ?? ""}
        </Typography>
        {user?.email ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {user.email}
          </Typography>
        ) : null}
        {userRoles.length > 0 ? (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 0.75,
              mt: 1.5,
              maxWidth: "100%",
            }}
          >
            {userRoles.map((role) => (
              <Chip
                key={role}
                label={role}
                size="small"
                variant="outlined"
                sx={{ borderRadius: "8px" }}
              />
            ))}
          </Box>
        ) : null}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Typography variant="h6" component="h2">
          {t("custom.user_permissions")}
        </Typography>

        {allApplications.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t("custom.no_applications_found")}
          </Typography>
        ) : (
          <Box
            component="ul"
            role="list"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
            }}
          >
            {allApplications.map((appWithRoles) => {
              const app = appWithRoles.application;
              if (!app) return null;
              const appId = app.id;
              const accessRoleName = getAccessRoleName(app);

              return (
                <Box component="li" key={appId ?? app.name ?? "app"}>
                  <AppPermissionCard
                    app={app}
                    availableRoles={appWithRoles.availableRoles ?? []}
                    hasAccess={hasAppAccess(app, userRoles)}
                    isAccessPending={
                      appId !== undefined &&
                      pendingKeys.has(`${appId}:${accessRoleName}`)
                    }
                    onAccessToggle={(checked) => toggleAccess(app, checked)}
                    hasRole={(role) => hasAppRole(app, role, userRoles)}
                    isRolePending={(role) =>
                      appId !== undefined && pendingKeys.has(`${appId}:${role}`)
                    }
                    onRoleToggle={(role, checked) =>
                      toggleRole(app, role, checked)
                    }
                  />
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
};
