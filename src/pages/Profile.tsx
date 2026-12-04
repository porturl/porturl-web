import { useAuth } from "react-oidc-context";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Divider,
  Chip,
  Button,
  CircularProgress,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { useHeader } from "../components/HeaderContext";
import { useApi } from "../api/ApiContext";

const Profile = () => {
  const auth = useAuth();
  const { t } = useTranslation();
  const { userApi } = useApi();

  useHeader({
    title: t("custom.user_profile"),
    actions: null,
    showSearch: false,
  });

  const { data: roles, isLoading: isLoadingRoles } = useQuery({
    queryKey: ["currentUser", "roles"],
    queryFn: () => userApi.getCurrentUserRoles(),
  });

  const fullName =
    auth.user?.profile.preferred_username ||
    auth.user?.profile.name ||
    auth.user?.profile.email;
  const avatar = auth.user?.profile.picture;
  const userId = auth.user?.profile.sub;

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
          <Avatar
            src={avatar}
            alt={fullName}
            sx={{ width: 120, height: 120, mb: 2, fontSize: "3rem" }}
          >
            {fullName?.[0]}
          </Avatar>
          <Typography variant="h5" sx={{ fontWeight: "bold" }}>
            {fullName}
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            {userId}
          </Typography>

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
