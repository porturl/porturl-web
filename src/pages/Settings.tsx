import { useState, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import {
  Box,
  Card,
  CardContent,
  Button,
  Typography,
  Divider,
  Alert,
  Select,
  MenuItem,
  FormControl,
  type SelectChangeEvent,
} from "@mui/material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import WarningIcon from "@mui/icons-material/Warning";
import LanguageIcon from "@mui/icons-material/Language";
import { useHeader } from "../components/HeaderContext";
import { useNotify } from "../components/NotificationContext";
import { useApi } from "../api/ApiContext";
import type { ExportData } from "../api/client";
import {
  getLanguageSetting,
  setLanguageSetting as persistLanguageSetting,
  availableLocales,
  getBrowserLocale,
} from "../i18n";

const Settings = () => {
  const { adminApi } = useApi();
  const notify = useNotify();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [languageSetting, setLanguageSetting] = useState(getLanguageSetting());

  useHeader({
    title: t("pages.settings"),
    actions: null,
    showSearch: false,
  });

  const handleLanguageChange = (event: SelectChangeEvent) => {
    const newSetting = event.target.value;
    setLanguageSetting(newSetting);
    persistLanguageSetting(newSetting);
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      const data = await adminApi.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "porturl_export.json";
      a.click();
      window.URL.revokeObjectURL(url);
      notify(t("notification.updated"), { type: "success" });
    } catch (e: unknown) {
      notify(`Export failed: ${e instanceof Error ? e.message : String(e)}`, {
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const text = await file.text();
      const content = JSON.parse(text) as ExportData;
      await adminApi.importData({ exportData: content }, ({ init }) => ({
        headers: {
          ...(init.headers as Record<string, string>),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(content),
      }));
      notify(t("notification.created"), { type: "success" });
    } catch (e: unknown) {
      notify(`Import failed: ${e instanceof Error ? e.message : String(e)}`, {
        type: "error",
      });
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Card sx={{ maxWidth: 600, mb: 4 }}>
        <CardContent>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <LanguageIcon /> {t("custom.language")}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <FormControl fullWidth size="small">
            <Select
              value={languageSetting}
              onChange={handleLanguageChange}
              displayEmpty
            >
              <MenuItem value="system">
                {t("custom.system")} ({t(`custom.${getBrowserLocale()}`)})
              </MenuItem>
              {availableLocales.map((l) => (
                <MenuItem key={l.locale} value={l.locale}>
                  {t(`custom.${l.locale}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      <Card sx={{ maxWidth: 600, mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {t("custom.admin_operations")}
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box>
              <Typography variant="subtitle1" gutterBottom>
                {t("custom.export")}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {t("custom.export_description")}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<FileDownloadIcon />}
                onClick={handleExport}
                disabled={loading}
              >
                {t("custom.export")}
              </Button>
            </Box>

            <Divider />

            <Box>
              <Typography variant="subtitle1" gutterBottom color="error">
                {t("custom.import")}
              </Typography>
              <Alert severity="warning" icon={<WarningIcon />} sx={{ mb: 2 }}>
                {t("custom.import_description")}
              </Alert>
              <Button
                variant="contained"
                color="error"
                startIcon={<FileUploadIcon />}
                component="label"
                disabled={loading}
              >
                {t("custom.import")}
                <input
                  type="file"
                  hidden
                  accept=".json"
                  onChange={handleImport}
                />
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;
