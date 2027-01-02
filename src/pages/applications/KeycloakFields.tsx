import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Autocomplete, Box, TextField, Typography } from "@mui/material";
import { useApi } from "../../api/ApiContext";
import { RolesFields } from "./RolesFields";
import type { ApplicationFormValues } from "./types";

export const KeycloakFields = ({
  applicationId,
}: {
  applicationId?: number;
}) => {
  const { adminApi } = useApi();
  const { t } = useTranslation();
  const { control, setValue } = useFormContext<ApplicationFormValues>();
  const realm = useWatch({ control, name: "realm" });
  const clientId = useWatch({ control, name: "clientId" });
  const name = useWatch({ control, name: "name" });

  const { data: realms = [], isLoading: isLoadingRealms } = useQuery({
    queryKey: ["realms"],
    queryFn: () => adminApi.listRealms(),
  });

  const { data: clients = [], isFetching: isScanningClients } = useQuery({
    queryKey: ["realmClients", realm],
    queryFn: () => adminApi.scanRealmClients({ realm: realm! }),
    enabled: !!realm,
  });

  const isLinked = !!(
    realm &&
    clientId &&
    clients.some((c) => c.clientId === clientId)
  );

  return (
    <Box
      sx={{
        mt: 1,
        p: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "10px",
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Box>
        <Box sx={{ typography: "subtitle2" }}>
          {t("custom.keycloak_config")}
        </Box>
        <Typography variant="caption" color="text.secondary">
          {t("custom.sso_default_url_hint")}
        </Typography>
      </Box>

      <Controller
        name="realm"
        control={control}
        render={({ field }) => (
          <Autocomplete
            options={realms}
            value={field.value ?? null}
            loading={isLoadingRealms}
            onChange={(_event, newValue) => {
              field.onChange(newValue);
              if (newValue !== realm) {
                setValue("clientId", null);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("resources.applications.fields.realm")}
                fullWidth
              />
            )}
          />
        )}
      />

      <Controller
        name="clientId"
        control={control}
        render={({ field }) => {
          const selectedClient =
            clients.find((c) => c.clientId === field.value) ??
            (field.value ? { clientId: field.value, name: field.value } : null);

          return (
            <Autocomplete
              options={clients}
              value={selectedClient}
              disabled={!realm}
              loading={isScanningClients}
              getOptionLabel={(option) => option.name || option.clientId || ""}
              isOptionEqualToValue={(option, value) =>
                option.clientId === value.clientId
              }
              onChange={(_event, newValue) => {
                const nextClientId = newValue?.clientId ?? null;
                field.onChange(nextClientId);
                if (nextClientId && !name) {
                  const nextName = newValue?.name || nextClientId;
                  if (nextName) {
                    setValue("name", nextName);
                  }
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("resources.applications.fields.clientId")}
                  fullWidth
                />
              )}
            />
          );
        }}
      />

      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Box sx={{ typography: "body2", mr: 1 }}>
          {t("custom.link_status")}:
        </Box>
        <Box
          sx={{
            typography: "body2",
            fontWeight: "bold",
            color: isLinked ? "success.main" : "error.main",
          }}
        >
          {isLinked ? t("custom.linked") : t("custom.not_linked")}
        </Box>
      </Box>

      <RolesFields applicationId={applicationId} isLinked={isLinked} />
    </Box>
  );
};
