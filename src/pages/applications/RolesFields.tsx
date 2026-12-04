import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useFormContext, useWatch } from "react-hook-form";
import { Box, Button, Chip, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useApi } from "../../api/ApiContext";
import type { ApplicationFormValues } from "./types";

export const RolesFields = ({
  applicationId,
  isLinked,
}: {
  applicationId?: number;
  isLinked: boolean;
}) => {
  const { setValue, control } = useFormContext<ApplicationFormValues>();
  const { applicationApi } = useApi();
  const { t } = useTranslation();
  const availableRoles = useWatch({ control, name: "availableRoles" }) || [];
  const [newRole, setNewRole] = useState("");

  useEffect(() => {
    if (applicationId !== undefined && isLinked) {
      applicationApi
        .getApplicationRoles({ id: applicationId })
        .then((roles) => {
          setValue("availableRoles", roles);
        })
        .catch(() => {
          // Ignore role fetch errors if application is not linked yet
        });
    }
  }, [applicationId, isLinked, applicationApi, setValue]);

  const handleAddRole = () => {
    if (newRole && !availableRoles.includes(newRole)) {
      setValue("availableRoles", [...availableRoles, newRole]);
      setNewRole("");
    }
  };

  const handleRemoveRole = (roleToRemove: string) => {
    setValue(
      "availableRoles",
      availableRoles.filter((r) => r !== roleToRemove),
    );
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography
        variant="subtitle2"
        gutterBottom
        color={isLinked ? "textPrimary" : "textSecondary"}
      >
        {t("custom.application_roles")}
      </Typography>
      {!isLinked && (
        <Typography
          variant="caption"
          color="error"
          display="block"
          sx={{ mb: 1 }}
        >
          {t("custom.roles_unsupported")}
        </Typography>
      )}
      <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
        <TextField
          size="small"
          label={t("custom.new_role")}
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          disabled={!isLinked}
          fullWidth
        />
        <Button
          variant="outlined"
          onClick={handleAddRole}
          disabled={!isLinked || !newRole}
          startIcon={<AddIcon />}
        >
          {t("custom.add")}
        </Button>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {availableRoles.map((role) => (
          <Chip
            key={role}
            label={role}
            onDelete={isLinked ? () => handleRemoveRole(role) : undefined}
            disabled={!isLinked}
          />
        ))}
      </Box>
    </Box>
  );
};
