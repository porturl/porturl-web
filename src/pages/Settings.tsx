import { useState, type ChangeEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  Divider,
  FormControl,
  FormControlLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  type SelectChangeEvent,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import ContrastIcon from "@mui/icons-material/Contrast";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import LanguageIcon from "@mui/icons-material/Language";
import LightModeIcon from "@mui/icons-material/LightMode";
import PaletteIcon from "@mui/icons-material/Palette";
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightness";
import WarningIcon from "@mui/icons-material/Warning";
import { useHeader } from "../components/HeaderContext";
import { BrandingSettingsCard } from "../components/BrandingSettingsCard";
import { useNotify } from "../components/NotificationContext";
import { useApi } from "../api/ApiContext";
import type { ExportData } from "../api/client";
import {
  availableLocales,
  getBrowserLocale,
  getLanguageSetting,
  setLanguageSetting as persistLanguageSetting,
} from "../i18n";
import {
  normalizeHexColor,
  PALETTE_ORDER,
  PREDEFINED_PALETTES,
  QUICK_CUSTOM_SWATCHES,
  useAppTheme,
  type ColorSource,
  type PaletteId,
  type ThemeMode,
} from "../theme";

const Settings = () => {
  const { adminApi, userApi } = useApi();
  const notify = useNotify();
  const { t } = useTranslation();
  const { data: userRoles = [] } = useQuery({
    queryKey: ["users", "current", "roles"],
    queryFn: () => userApi.getCurrentUserRoles(),
    staleTime: 5 * 60 * 1000,
  });
  const isAdmin = userRoles.includes("ROLE_ADMIN");
  const {
    themeMode,
    resolvedMode,
    systemMode,
    colorSource,
    predefinedPalette,
    customColor,
    translucentAppBackground,
    brandHasColorScheme,
    colorLockedByBranding,
    hasUserColorPreference,
    setThemeMode,
    setColorSource,
    setPredefinedPalette,
    setCustomColor,
    clearUserColorPreference,
    setTranslucentAppBackground,
  } = useAppTheme();

  const [loading, setLoading] = useState(false);
  const [languageSetting, setLanguageSetting] = useState(getLanguageSetting());
  const [hexDraft, setHexDraft] = useState<string | null>(null);

  const hexInput = hexDraft ?? customColor;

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

  const handleThemeModeChange = (
    _event: React.MouseEvent<HTMLElement>,
    next: ThemeMode | null,
  ) => {
    if (next) {
      setThemeMode(next);
    }
  };

  const handleHexInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setHexDraft(raw);
    const normalized = normalizeHexColor(raw);
    if (normalized) {
      setCustomColor(normalized);
    }
  };

  const handleHexInputBlur = () => {
    if (hexDraft !== null) {
      const normalized = normalizeHexColor(hexDraft);
      if (normalized) {
        setCustomColor(normalized);
      }
      setHexDraft(null);
    }
  };

  const handlePickCustomColor = (hex: string) => {
    setHexDraft(null);
    setCustomColor(hex);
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

  const systemModeLabel =
    systemMode === "dark" ? t("custom.theme_dark") : t("custom.theme_light");

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        maxWidth: 1120,
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" },
        gap: 3,
        alignItems: "start",
      }}
    >
      {/* Appearance (Theme Mode) */}
      <Card variant="outlined">
        <CardContent>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <ContrastIcon fontSize="small" color="primary" />
            {t("custom.appearance")}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1.5 }}
          >
            {t("custom.theme_mode")}
          </Typography>
          <ToggleButtonGroup
            value={themeMode}
            exclusive
            fullWidth
            size="small"
            onChange={handleThemeModeChange}
            aria-label={t("custom.theme_mode")}
          >
            <ToggleButton value="system" sx={{ gap: 0.75, py: 1 }}>
              <SettingsBrightnessIcon fontSize="small" />
              <span>
                {t("custom.system")} ({systemModeLabel})
              </span>
            </ToggleButton>
            <ToggleButton value="light" sx={{ gap: 0.75, py: 1 }}>
              <LightModeIcon fontSize="small" />
              <span>{t("custom.theme_light")}</span>
            </ToggleButton>
            <ToggleButton value="dark" sx={{ gap: 0.75, py: 1 }}>
              <DarkModeIcon fontSize="small" />
              <span>{t("custom.theme_dark")}</span>
            </ToggleButton>
          </ToggleButtonGroup>

          <Divider sx={{ my: 2 }} />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {t("custom.translucent_app_background")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("custom.translucent_app_background_hint")}
              </Typography>
            </Box>
            <Switch
              checked={translucentAppBackground}
              onChange={(e) => setTranslucentAppBackground(e.target.checked)}
              slotProps={{
                input: {
                  "aria-label": t("custom.translucent_app_background"),
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Color Theme (Predefined & Custom) */}
      <Card variant="outlined">
        <CardContent>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              mb: 0.75,
            }}
          >
            <Typography
              variant="h6"
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              <PaletteIcon fontSize="small" color="primary" />
              {t("custom.color_theme")}
            </Typography>
            {brandHasColorScheme &&
              !colorLockedByBranding &&
              hasUserColorPreference && (
                <Button
                  type="button"
                  size="small"
                  onClick={() => {
                    setHexDraft(null);
                    clearUserColorPreference();
                  }}
                >
                  {t("custom.branding_use_default_color")}
                </Button>
              )}
          </Box>
          <Divider sx={{ mb: 1.5 }} />

          {colorLockedByBranding && (
            <Alert severity="info" sx={{ mb: 1.5 }}>
              {t("custom.branding_color_locked")}
            </Alert>
          )}

          <RadioGroup
            value={colorSource}
            onChange={(e) => setColorSource(e.target.value as ColorSource)}
          >
            <FormControlLabel
              value="predefined"
              control={<Radio size="small" disabled={colorLockedByBranding} />}
              label={t("custom.color_predefined")}
              disabled={colorLockedByBranding}
            />
            {colorSource === "predefined" && (
              <Box
                sx={{
                  pl: 4,
                  pt: 1,
                  pb: 1.5,
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(136px, 1fr))",
                  gap: 1.25,
                  opacity: colorLockedByBranding ? 0.6 : 1,
                }}
              >
                {PALETTE_ORDER.map((paletteId: PaletteId) => {
                  const preview = PREDEFINED_PALETTES[paletteId][resolvedMode];
                  const selected = predefinedPalette === paletteId;
                  return (
                    <ButtonBase
                      key={paletteId}
                      onClick={() => setPredefinedPalette(paletteId)}
                      disabled={colorLockedByBranding}
                      aria-pressed={selected}
                      sx={(theme) => ({
                        display: "flex",
                        alignItems: "center",
                        gap: 1.25,
                        p: 1.25,
                        borderRadius: "12px",
                        textAlign: "left",
                        border: "2px solid",
                        borderColor: selected
                          ? theme.palette.primary.main
                          : theme.palette.surface.border,
                        bgcolor: selected
                          ? theme.palette.surface.primaryContainer
                          : theme.palette.surface.category,
                        color: selected
                          ? theme.palette.surface.onPrimaryContainer
                          : theme.palette.text.primary,
                        transition: "border-color 0.15s ease, background-color 0.15s ease",
                        "&:hover": {
                          borderColor: colorLockedByBranding
                            ? undefined
                            : theme.palette.primary.main,
                        },
                      })}
                    >
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          bgcolor: preview.primary,
                          color: preview.onPrimary,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          border: "2px solid",
                          borderColor: preview.card,
                          boxShadow: `0 0 0 1px ${preview.border}`,
                          forcedColorAdjust: "none",
                        }}
                      >
                        {selected && <CheckIcon sx={{ fontSize: 16 }} />}
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ fontWeight: selected ? 600 : 500 }}
                        >
                          {t(`custom.palette_${paletteId}`)}
                        </Typography>
                        <Box sx={{ display: "flex", gap: 0.5, mt: 0.5 }}>
                          {[preview.canvas, preview.category, preview.card].map(
                            (swatch, idx) => (
                              <Box
                                key={idx}
                                sx={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: "50%",
                                  bgcolor: swatch,
                                  border: `1px solid ${preview.borderStrong}`,
                                  forcedColorAdjust: "none",
                                }}
                              />
                            ),
                          )}
                        </Box>
                      </Box>
                    </ButtonBase>
                  );
                })}
              </Box>
            )}

            <FormControlLabel
              value="custom"
              control={<Radio size="small" disabled={colorLockedByBranding} />}
              label={t("custom.color_custom")}
              disabled={colorLockedByBranding}
            />
            {colorSource === "custom" && (
              <Box
                sx={{
                  pl: 4,
                  pt: 1,
                  pb: 0.5,
                  opacity: colorLockedByBranding ? 0.6 : 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    flexWrap: "wrap",
                    mb: 1.5,
                  }}
                >
                  <Box
                    component="label"
                    sx={(theme) => ({
                      position: "relative",
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      bgcolor: customColor,
                      border: `2px solid ${theme.palette.surface.borderStrong}`,
                      cursor: colorLockedByBranding ? "default" : "pointer",
                      overflow: "hidden",
                      flexShrink: 0,
                      forcedColorAdjust: "none",
                    })}
                    aria-label={t("custom.custom_accent_color")}
                  >
                    <input
                      type="color"
                      value={customColor}
                      disabled={colorLockedByBranding}
                      onChange={(e) => handlePickCustomColor(e.target.value)}
                      style={{
                        opacity: 0,
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        cursor: colorLockedByBranding ? "default" : "pointer",
                      }}
                    />
                  </Box>
                  <TextField
                    size="small"
                    label={t("custom.custom_accent_color")}
                    value={hexInput}
                    disabled={colorLockedByBranding}
                    onChange={handleHexInputChange}
                    onBlur={handleHexInputBlur}
                    sx={{ width: 140 }}
                    slotProps={{
                      htmlInput: {
                        maxLength: 7,
                        spellCheck: false,
                      },
                    }}
                  />
                </Box>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {QUICK_CUSTOM_SWATCHES.map((swatch) => {
                    const isSelected = customColor === swatch;
                    return (
                      <ButtonBase
                        key={swatch}
                        onClick={() => handlePickCustomColor(swatch)}
                        disabled={colorLockedByBranding}
                        aria-label={swatch}
                        aria-pressed={isSelected}
                        sx={(theme) => ({
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          bgcolor: swatch,
                          color: "#FFFFFF",
                          border: "2px solid",
                          borderColor: isSelected
                            ? theme.palette.text.primary
                            : "transparent",
                          boxShadow: isSelected
                            ? `0 0 0 2px ${theme.palette.surface.card}`
                            : `inset 0 0 0 1px rgba(0,0,0,0.15)`,
                          forcedColorAdjust: "none",
                        })}
                      >
                        {isSelected && <CheckIcon sx={{ fontSize: 15 }} />}
                      </ButtonBase>
                    );
                  })}
                </Box>
              </Box>
            )}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Language */}
      <Card variant="outlined">
        <CardContent>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <LanguageIcon fontSize="small" color="primary" />
            {t("custom.language")}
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

      {/* Branding (Admin) */}
      {isAdmin && <BrandingSettingsCard />}

      {/* Admin Operations */}
      {isAdmin && (
        <Card variant="outlined">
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
      )}
    </Box>
  );
};

export default Settings;
