import { useTranslation } from "react-i18next";
import {
  alpha,
  Box,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  Switch,
  Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import type { Application } from "../../api/client";

interface AppPermissionCardProps {
  app: Application;
  availableRoles: readonly string[];
  hasAccess: boolean;
  isAccessPending: boolean;
  onAccessToggle: (checked: boolean) => void;
  hasRole: (role: string) => boolean;
  isRolePending: (role: string) => boolean;
  onRoleToggle: (role: string, checked: boolean) => void;
}

export const AppPermissionCard = ({
  app,
  availableRoles,
  hasAccess,
  isAccessPending,
  onAccessToggle,
  hasRole,
  isRolePending,
  onRoleToggle,
}: AppPermissionCardProps) => {
  const { t } = useTranslation();
  const appName = app.name ?? "";

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Typography
            variant="subtitle1"
            component="h3"
            sx={{ minWidth: 0, wordBreak: "break-word" }}
          >
            {appName}
          </Typography>

          <FormControlLabel
            label={t("custom.grant_access")}
            labelPlacement="start"
            sx={{
              m: 0,
              gap: 1,
              "& .MuiFormControlLabel-label": {
                fontSize: "0.8125rem",
                fontWeight: 500,
                color: "text.secondary",
              },
            }}
            control={
              <Switch
                checked={hasAccess}
                disabled={isAccessPending}
                onChange={(_event, checked) => onAccessToggle(checked)}
                slotProps={{
                  input: {
                    "aria-label": t("custom.grant_access_for_app", {
                      name: appName,
                    }),
                  },
                }}
              />
            }
          />
        </Box>

        <Box sx={{ mt: 1.5 }}>
          {availableRoles.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              {t("custom.no_roles_defined")}
            </Typography>
          ) : (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              {availableRoles.map((role) => {
                const isChecked = hasRole(role);
                const pending = isRolePending(role);
                return (
                  <Chip
                    key={role}
                    component="button"
                    type="button"
                    clickable
                    disabled={pending}
                    label={role}
                    aria-pressed={isChecked}
                    variant={isChecked ? "filled" : "outlined"}
                    icon={
                      isChecked ? (
                        <CheckIcon fontSize="small" aria-hidden="true" />
                      ) : undefined
                    }
                    onClick={() => onRoleToggle(role, !isChecked)}
                    sx={(theme) => ({
                      borderRadius: "8px",
                      fontWeight: isChecked ? 600 : 500,
                      ...(isChecked
                        ? {
                            backgroundColor:
                              theme.palette.surface.primaryContainer,
                            color: theme.palette.surface.onPrimaryContainer,
                            border: `1px solid ${theme.palette.primary.main}`,
                            "& .MuiChip-icon": {
                              color: theme.palette.surface.onPrimaryContainer,
                            },
                            "&:hover": {
                              backgroundColor: alpha(
                                theme.palette.primary.main,
                                theme.palette.mode === "dark" ? 0.34 : 0.22,
                              ),
                            },
                          }
                        : {
                            borderColor: theme.palette.surface.borderStrong,
                            color: theme.palette.text.primary,
                            "&:hover": {
                              backgroundColor: theme.palette.action.hover,
                            },
                          }),
                      "&:focus-visible": {
                        outline: `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: 2,
                      },
                    })}
                  />
                );
              })}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};
