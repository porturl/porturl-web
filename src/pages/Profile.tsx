import { useRef, type ChangeEvent } from "react";
import { useAuth } from "react-oidc-context";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Divider,
  Chip,
  Button,
  CircularProgress,
  IconButton,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import { useHeader } from "../components/HeaderContext";
import { useApi } from "../api/ApiContext";
import { UserAvatar } from "../components/UserAvatar";
import { useNotify } from "../components/NotificationContext";
import { getUserFullName } from "../utils/userDisplay";

const Profile = () => {
  const auth = useAuth();
  const { t } = useTranslation();
  const { userApi, imageApi } = useApi();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useHeader({
    title: t("custom.user_profile"),
    actions: null,
    showSearch: false,
  });

  const { data: currentUser } = useQuery({
    queryKey: ["users", "current"],
    queryFn: () => userApi.getCurrentUser(),
  });

  const { data: roles, isLoading: isLoadingRoles } = useQuery({
    queryKey: ["users", "current", "roles"],
    queryFn: () => userApi.getCurrentUserRoles(),
  });

  const updatePictureMutation = useMutation({
    mutationFn: async (file: File) => {
      const uploaded = await imageApi.uploadImage({ file });
      return userApi.updateCurrentUser({
        userUpdateRequest: { image: uploaded.filename ?? null },
      });
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["users", "current"], updatedUser);
      void queryClient.invalidateQueries({ queryKey: ["users"] });
      notify(t("custom.user_updated"), { type: "success" });
    },
    onError: (err: Error) => {
      notify(`Error: ${err.message}`, { type: "error" });
    },
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updatePictureMutation.mutate(file);
    }
    e.target.value = "";
  };

  const fullName = getUserFullName(currentUser);
  const oidcName =
    auth.user?.profile.name ||
    auth.user?.profile.preferred_username ||
    auth.user?.profile.email;
  const headline = fullName || currentUser?.username || oidcName || "";
  const username = currentUser?.username || auth.user?.profile.preferred_username;
  const email = currentUser?.email ?? auth.user?.profile.email;

  return (
    <Box sx={{ p: 3 }}>
      <Card sx={{ maxWidth: 600 }}>
        <CardContent
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            p: 4,
          }}
        >
          <Box sx={{ position: "relative", mb: 2 }}>
            <UserAvatar
              user={currentUser}
              size={120}
              fallbackName={oidcName}
              fallbackSrc={auth.user?.profile.picture}
            />
            <IconButton
              type="button"
              color="primary"
              aria-label={t("custom.edit_profile_picture")}
              disabled={updatePictureMutation.isPending}
              onClick={() => fileInputRef.current?.click()}
              sx={(theme) => ({
                position: "absolute",
                right: 0,
                bottom: 0,
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                "&:hover": {
                  bgcolor: theme.palette.primary.dark,
                },
                width: 40,
                height: 40,
              })}
            >
              {updatePictureMutation.isPending ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <PhotoCameraIcon fontSize="small" />
              )}
            </IconButton>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleFileChange}
              style={{
                position: "absolute",
                clipPath: "inset(50%)",
                overflow: "hidden",
                width: 1,
                height: 1,
                margin: -1,
                padding: 0,
                border: 0,
              }}
            />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: "bold" }}>
            {headline}
          </Typography>
          {fullName && username ? (
            <Typography variant="body1" color="text.secondary">
              @{username}
            </Typography>
          ) : null}
          {email ? (
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {email}
            </Typography>
          ) : null}

          <Divider sx={{ width: "100%", my: 3 }} />

          <Box sx={{ width: "100%", mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t("custom.roles")}
            </Typography>
            {isLoadingRoles ? (
              <CircularProgress size={20} />
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {(roles && roles.length > 0 ? roles : ["USER"]).map((role) => (
                  <Chip key={role} label={role} variant="outlined" />
                ))}
              </Box>
            )}
          </Box>

          <Button
            type="button"
            variant="outlined"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={() => void auth.signoutRedirect()}
            fullWidth
          >
            {t("custom.logout")}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Profile;
