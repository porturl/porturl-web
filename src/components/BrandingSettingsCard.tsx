import { useCallback, useRef, useState, type ChangeEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Radio,
  RadioGroup,
  Slider,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BrushIcon from "@mui/icons-material/Brush";
import CheckIcon from "@mui/icons-material/Check";
import DeleteIcon from "@mui/icons-material/Delete";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SaveIcon from "@mui/icons-material/Save";
import UploadIcon from "@mui/icons-material/Upload";
import Cropper, { type Area } from "react-easy-crop";
import { useApi } from "../api/ApiContext";
import type { Branding, IconCatalogEntry } from "../api/client";
import {
  normalizeHexColor,
  PALETTE_ORDER,
  PREDEFINED_PALETTES,
  QUICK_CUSTOM_SWATCHES,
  useAppTheme,
  type ColorSource,
  type PaletteId,
} from "../theme";
import { BrandLogo } from "./BrandLogo";
import {
  DEFAULT_BRANDING,
  parseBrandingPayload,
  resolveBrandingLogoUrl,
  useBranding,
} from "./BrandingContext";
import { IconPickerDialog } from "./IconPickerDialog";
import { useNotify } from "./NotificationContext";

type BrandColorMode = "none" | ColorSource;

const DEFAULT_BRAND_CUSTOM_COLOR = "#4F46E5";

const cropImageToBlob = async (
  imageSrc: string,
  pixelCrop: Area,
): Promise<Blob> => {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2d context");

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Canvas is empty"));
        return;
      }
      resolve(blob);
    }, "image/png");
  });
};

export const BrandingSettingsCard = () => {
  const { t } = useTranslation();
  const { adminApi, imageApi } = useApi();
  const { branding, setBranding } = useBranding();
  const { resolvedMode } = useAppTheme();
  const queryClient = useQueryClient();
  const notify = useNotify();

  const apiUrl = window.env?.apiUrl || "http://localhost:8080/api";
  const backendBaseUrl = apiUrl.endsWith("/api")
    ? apiUrl.slice(0, -4)
    : apiUrl;

  const [nameDraft, setNameDraft] = useState<string | undefined>(undefined);
  const [logoDraft, setLogoDraft] = useState<{
    value: string | null;
    previewUrl: string | null;
    pendingFile: File | null;
  } | null>(null);
  const [colorModeDraft, setColorModeDraft] = useState<
    BrandColorMode | undefined
  >(undefined);
  const [paletteDraft, setPaletteDraft] = useState<PaletteId | undefined>(
    undefined,
  );
  const [customColorDraft, setCustomColorDraft] = useState<string | undefined>(
    undefined,
  );
  const [hexInputDraft, setHexInputDraft] = useState<string | null>(null);
  const [allowOverrideDraft, setAllowOverrideDraft] = useState<
    boolean | undefined
  >(undefined);

  const [pickerOpen, setPickerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);

  const nameInput = nameDraft ?? (branding.customized ? branding.name : "");
  const logoValue = logoDraft ? logoDraft.value : (branding.logo ?? null);
  const previewUrl = logoDraft
    ? logoDraft.previewUrl
    : (branding.logoUrl ?? null);
  const pendingFile = logoDraft?.pendingFile ?? null;
  const colorMode: BrandColorMode =
    colorModeDraft ?? (branding.colorSource ?? "none");
  const selectedPalette: PaletteId =
    paletteDraft ?? branding.predefinedPalette ?? "Default";
  const selectedCustomColor: string =
    customColorDraft ?? branding.customColor ?? DEFAULT_BRAND_CUSTOM_COLOR;
  const hexInput = hexInputDraft ?? selectedCustomColor;
  const allowUserColorOverride: boolean =
    allowOverrideDraft ?? branding.allowUserColorOverride;

  const dirty =
    nameDraft !== undefined ||
    logoDraft !== null ||
    colorModeDraft !== undefined ||
    paletteDraft !== undefined ||
    customColorDraft !== undefined ||
    allowOverrideDraft !== undefined;

  const applyServerBranding = useCallback(
    (next: Branding) => {
      const normalized = parseBrandingPayload(next, backendBaseUrl);
      setBranding(normalized);
      setNameDraft(undefined);
      setLogoDraft(null);
      setColorModeDraft(undefined);
      setPaletteDraft(undefined);
      setCustomColorDraft(undefined);
      setHexInputDraft(null);
      setAllowOverrideDraft(undefined);
      void queryClient.invalidateQueries({ queryKey: ["branding"] });
    },
    [backendBaseUrl, queryClient, setBranding],
  );

  const fetchCatalogMutation = useMutation({
    mutationFn: (entry: IconCatalogEntry) => {
      if (!entry.reference) {
        return Promise.reject(new Error("Missing icon reference"));
      }
      return imageApi.fetchIconFromCatalog({
        iconFetchRequest: {
          reference: entry.reference,
          format: entry.format ?? "svg",
        },
      });
    },
    onSuccess: (res, entry) => {
      if (res.filename) {
        setLogoDraft({
          value: res.filename,
          previewUrl:
            resolveBrandingLogoUrl(res.url ?? res.filename, backendBaseUrl) ??
            entry.previewUrl ??
            null,
          pendingFile: null,
        });
        notify(t("custom.icon_fetched"), { type: "success" });
      }
    },
    onError: () => {
      notify(t("custom.icon_fetch_failed"), { type: "error" });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      let effectiveLogo = logoValue;
      if (pendingFile) {
        const uploaded = await imageApi.uploadImage({ file: pendingFile });
        effectiveLogo = uploaded.filename ?? effectiveLogo;
      }
      const trimmedName = nameInput.trim();
      return adminApi.updateBranding({
        brandingUpdateRequest: {
          name: trimmedName.length > 0 ? trimmedName : null,
          logo: effectiveLogo ?? "",
          colorSource: colorMode === "none" ? null : colorMode,
          predefinedPalette:
            colorMode === "predefined" ? selectedPalette : null,
          customColor: colorMode === "custom" ? selectedCustomColor : null,
          allowUserColorOverride,
        },
      });
    },
    onSuccess: (updated) => {
      applyServerBranding(updated);
      notify(t("custom.branding_saved"), { type: "success" });
    },
    onError: (err: unknown) => {
      notify(
        `${t("custom.branding_save_failed")}: ${err instanceof Error ? err.message : String(err)}`,
        { type: "error" },
      );
    },
  });

  const resetMutation = useMutation({
    mutationFn: () => adminApi.resetBranding(),
    onSuccess: (updated) => {
      applyServerBranding(updated);
      notify(t("custom.branding_reset_success"), { type: "success" });
    },
    onError: (err: unknown) => {
      notify(
        `${t("custom.branding_save_failed")}: ${err instanceof Error ? err.message : String(err)}`,
        { type: "error" },
      );
    },
  });

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const isSvg =
      file.type === "image/svg+xml" ||
      file.name.toLowerCase().endsWith(".svg");
    if (isSvg) {
      setLogoDraft({
        value: file.name,
        previewUrl: URL.createObjectURL(file),
        pendingFile: file,
      });
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      setCropSrc(reader.result as string);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropDialogOpen(true);
    });
    reader.readAsDataURL(file);
  };

  const handleApplyCrop = async () => {
    if (!cropSrc || !croppedAreaPixels) return;
    try {
      const blob = await cropImageToBlob(cropSrc, croppedAreaPixels);
      const file = new File([blob], "branding-logo.png", { type: "image/png" });
      setLogoDraft({
        value: file.name,
        previewUrl: URL.createObjectURL(blob),
        pendingFile: file,
      });
      setCropDialogOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearLogo = () => {
    setLogoDraft({
      value: null,
      previewUrl: null,
      pendingFile: null,
    });
  };

  const handleHexInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setHexInputDraft(raw);
    const normalized = normalizeHexColor(raw);
    if (normalized) {
      setCustomColorDraft(normalized);
    }
  };

  const handleHexInputBlur = () => {
    if (hexInputDraft !== null) {
      const normalized = normalizeHexColor(hexInputDraft);
      if (normalized) {
        setCustomColorDraft(normalized);
      }
      setHexInputDraft(null);
    }
  };

  const handlePickCustomColor = (hex: string) => {
    setHexInputDraft(null);
    setCustomColorDraft(hex);
  };

  const isBusy =
    saveMutation.isPending ||
    resetMutation.isPending ||
    fetchCatalogMutation.isPending;

  const defaultName = branding.defaultName || DEFAULT_BRANDING.name;
  const effectivePreviewName = nameInput.trim() || defaultName;

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography
          variant="h6"
          gutterBottom
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <BrushIcon fontSize="small" color="primary" />
          {t("custom.branding")}
        </Typography>
        <Divider sx={{ mb: 2 }} />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          <Typography variant="body2" color="text.secondary">
            {t("custom.branding_description")}
          </Typography>

          <TextField
            size="small"
            fullWidth
            label={t("custom.branding_name")}
            placeholder={defaultName}
            value={nameInput}
            onChange={(e) => setNameDraft(e.target.value)}
            helperText={t("custom.branding_name_hint", { defaultName })}
            disabled={isBusy}
          />

          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1.25 }}
            >
              {t("custom.branding_logo")}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box
                sx={(theme) => ({
                  position: "relative",
                  p: 1.5,
                  borderRadius: "14px",
                  border: `1px solid ${theme.palette.surface.borderStrong}`,
                  bgcolor: theme.palette.surface.category,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1.25,
                })}
              >
                <BrandLogo logoUrl={previewUrl} size={40} />
                <Typography
                  variant="subtitle1"
                  noWrap
                  sx={{ fontWeight: 600, maxWidth: 160 }}
                >
                  {effectivePreviewName}
                </Typography>
                {fetchCatalogMutation.isPending && (
                  <CircularProgress
                    size={22}
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: 26,
                      mt: "-11px",
                    }}
                  />
                )}
              </Box>

              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                >
                  {t("custom.branding_upload_logo")}
                </Button>
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={() => setPickerOpen(true)}
                  disabled={isBusy}
                >
                  {t("custom.browse_icons")}
                </Button>
                {previewUrl && (
                  <Button
                    type="button"
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={handleClearLogo}
                    disabled={isBusy}
                  >
                    {t("custom.branding_use_default_icon")}
                  </Button>
                )}
              </Box>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.svg"
                hidden
                onChange={handleFileChange}
              />
            </Box>
          </Box>

          <Divider />

          {/* Brand Default Color Scheme */}
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 1 }}
            >
              {t("custom.branding_color_scheme")}
            </Typography>

            <RadioGroup
              value={colorMode}
              onChange={(e) =>
                setColorModeDraft(e.target.value as BrandColorMode)
              }
            >
              <FormControlLabel
                value="none"
                control={<Radio size="small" disabled={isBusy} />}
                label={t("custom.branding_color_none")}
              />
              <FormControlLabel
                value="predefined"
                control={<Radio size="small" disabled={isBusy} />}
                label={t("custom.color_predefined")}
              />
              {colorMode === "predefined" && (
                <Box
                  sx={{
                    pl: 4,
                    pt: 1,
                    pb: 1.5,
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(126px, 1fr))",
                    gap: 1,
                  }}
                >
                  {PALETTE_ORDER.map((paletteId: PaletteId) => {
                    const preview =
                      PREDEFINED_PALETTES[paletteId][resolvedMode];
                    const selected = selectedPalette === paletteId;
                    return (
                      <ButtonBase
                        key={paletteId}
                        onClick={() => setPaletteDraft(paletteId)}
                        disabled={isBusy}
                        aria-pressed={selected}
                        sx={(theme) => ({
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          p: 1,
                          borderRadius: "10px",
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
                          "&:hover": {
                            borderColor: theme.palette.primary.main,
                          },
                        })}
                      >
                        <Box
                          sx={{
                            width: 22,
                            height: 22,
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
                          {selected && <CheckIcon sx={{ fontSize: 13 }} />}
                        </Box>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ fontWeight: selected ? 600 : 500 }}
                        >
                          {t(`custom.palette_${paletteId}`)}
                        </Typography>
                      </ButtonBase>
                    );
                  })}
                </Box>
              )}

              <FormControlLabel
                value="custom"
                control={<Radio size="small" disabled={isBusy} />}
                label={t("custom.color_custom")}
              />
              {colorMode === "custom" && (
                <Box sx={{ pl: 4, pt: 1, pb: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      flexWrap: "wrap",
                      mb: 1.25,
                    }}
                  >
                    <Box
                      component="label"
                      sx={(theme) => ({
                        position: "relative",
                        width: 38,
                        height: 38,
                        borderRadius: "50%",
                        bgcolor: selectedCustomColor,
                        border: `2px solid ${theme.palette.surface.borderStrong}`,
                        cursor: isBusy ? "default" : "pointer",
                        overflow: "hidden",
                        flexShrink: 0,
                        forcedColorAdjust: "none",
                      })}
                      aria-label={t("custom.custom_accent_color")}
                    >
                      <input
                        type="color"
                        value={selectedCustomColor}
                        disabled={isBusy}
                        onChange={(e) => handlePickCustomColor(e.target.value)}
                        style={{
                          opacity: 0,
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          cursor: isBusy ? "default" : "pointer",
                        }}
                      />
                    </Box>
                    <TextField
                      size="small"
                      label={t("custom.custom_accent_color")}
                      value={hexInput}
                      onChange={handleHexInputChange}
                      onBlur={handleHexInputBlur}
                      disabled={isBusy}
                      sx={{ width: 140 }}
                      slotProps={{
                        htmlInput: {
                          maxLength: 7,
                          spellCheck: false,
                        },
                      }}
                    />
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                    {QUICK_CUSTOM_SWATCHES.map((swatch) => {
                      const isSelected = selectedCustomColor === swatch;
                      return (
                        <ButtonBase
                          key={swatch}
                          onClick={() => handlePickCustomColor(swatch)}
                          disabled={isBusy}
                          aria-label={swatch}
                          aria-pressed={isSelected}
                          sx={(theme) => ({
                            width: 26,
                            height: 26,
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
                          {isSelected && <CheckIcon sx={{ fontSize: 14 }} />}
                        </ButtonBase>
                      );
                    })}
                  </Box>
                </Box>
              )}
            </RadioGroup>

            {colorMode !== "none" && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                  mt: 1.5,
                }}
              >
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {t("custom.branding_allow_user_color_override")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t("custom.branding_allow_user_color_override_hint")}
                  </Typography>
                </Box>
                <Switch
                  checked={allowUserColorOverride}
                  disabled={isBusy}
                  onChange={(e) => setAllowOverrideDraft(e.target.checked)}
                  slotProps={{
                    input: {
                      "aria-label": t(
                        "custom.branding_allow_user_color_override",
                      ),
                    },
                  }}
                />
              </Box>
            )}
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1,
              pt: 0.5,
            }}
          >
            <Button
              type="button"
              size="small"
              color="inherit"
              startIcon={<RestartAltIcon />}
              onClick={() => resetMutation.mutate()}
              disabled={isBusy || (!branding.customized && !dirty)}
            >
              {t("custom.branding_reset")}
            </Button>
            <Button
              type="button"
              variant="contained"
              size="small"
              startIcon={<SaveIcon />}
              onClick={() => saveMutation.mutate()}
              disabled={isBusy || !dirty}
            >
              {t("action.save")}
            </Button>
          </Box>
        </Box>

        <IconPickerDialog
          open={pickerOpen}
          initialQuery={nameInput.trim()}
          onSelect={(entry) => {
            setPickerOpen(false);
            fetchCatalogMutation.mutate(entry);
          }}
          onClose={() => setPickerOpen(false)}
        />

        <Dialog
          open={cropDialogOpen}
          onClose={() => setCropDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>{t("custom.branding_crop_logo")}</DialogTitle>
          <DialogContent sx={{ height: 380, position: "relative", p: 0 }}>
            {cropSrc && (
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
                cropShape="rect"
                showGrid={false}
              />
            )}
          </DialogContent>
          <DialogActions
            sx={{ flexDirection: "column", alignItems: "stretch", px: 3, pb: 3 }}
          >
            <Box sx={{ px: 2, pb: 2 }}>
              <Typography variant="caption">{t("custom.zoom")}</Typography>
              <Slider
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                onChange={(_, value) => setZoom(value as number)}
              />
            </Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
              <Button type="button" onClick={() => setCropDialogOpen(false)}>
                {t("custom.cancel")}
              </Button>
              <Button
                type="button"
                variant="contained"
                onClick={handleApplyCrop}
              >
                {t("custom.apply")}
              </Button>
            </Box>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};
