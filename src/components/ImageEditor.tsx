import { useState, useCallback, useRef, type ChangeEvent } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Box,
  Typography,
  Avatar,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Slider,
} from "@mui/material";
import AddAPhotoIcon from "@mui/icons-material/AddAPhoto";
import DeleteIcon from "@mui/icons-material/Delete";
import Cropper, { type Area } from "react-easy-crop";

export interface CroppedImageValue {
  rawFile: File;
  src: string;
  title: string;
}

const getCroppedImg = async (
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

interface ImageEditorProps<TFieldValues extends FieldValues> {
  name: FieldPath<TFieldValues>;
  control: Control<TFieldValues>;
  label?: string;
  dialogTitle?: string;
  filename?: string;
  existingIconUrl?: string;
  previewOverrideUrl?: string;
  isLoading?: boolean;
  objectFit?: "contain" | "cover";
  allowRemove?: boolean;
  fallbackText?: string;
  size?: number;
}

const ImageEditor = <TFieldValues extends FieldValues>({
  name,
  control,
  label,
  dialogTitle,
  filename = "icon.png",
  existingIconUrl,
  previewOverrideUrl,
  isLoading = false,
  objectFit = "contain",
  allowRemove = false,
  fallbackText,
  size = 112,
}: ImageEditorProps<TFieldValues>) => {
  const { t } = useTranslation();
  const {
    field: { value, onChange },
  } = useController({ name, control });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const croppedValue = value as CroppedImageValue | string | null | undefined;
  const isExplicitlyCleared = croppedValue === null || croppedValue === "";
  const currentPreview = isExplicitlyCleared
    ? undefined
    : typeof croppedValue === "object" && croppedValue?.src
      ? croppedValue.src
      : previewOverrideUrl || existingIconUrl;

  const onCropComplete = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    [],
  );

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImageSrc(reader.result as string);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setIsDialogOpen(true);
      });
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleSaveCrop = async () => {
    try {
      if (imageSrc && croppedAreaPixels) {
        const croppedImageBlob = await getCroppedImg(
          imageSrc,
          croppedAreaPixels,
        );
        const file = new File([croppedImageBlob], filename, {
          type: "image/png",
        });

        const nextValue: CroppedImageValue = {
          rawFile: file,
          src: URL.createObjectURL(croppedImageBlob),
          title: filename,
        };
        onChange(nextValue);
        setIsDialogOpen(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        my: 1,
      }}
    >
      {label && (
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
          {label}
        </Typography>
      )}
      <Box sx={{ position: "relative" }}>
        <Box
          component="button"
          type="button"
          disabled={isLoading}
          aria-label={dialogTitle || label || t("custom.edit_icon")}
          onClick={() => {
            if (!isLoading) {
              fileInputRef.current?.click();
            }
          }}
          sx={(theme) => ({
            p: 0,
            border: 0,
            background: "none",
            borderRadius: "50%",
            cursor: isLoading ? "wait" : "pointer",
            display: "block",
            "&:focus-visible": {
              outline: `3px solid ${theme.palette.primary.main}`,
              outlineOffset: "3px",
            },
          })}
        >
          <Avatar
            src={currentPreview}
            sx={(theme) => ({
              width: size,
              height: size,
              fontSize: size >= 96 ? "2rem" : "1.5rem",
              fontWeight: 600,
              border: "2px solid",
              borderColor: "primary.main",
              bgcolor: currentPreview
                ? theme.palette.surface.category
                : theme.palette.surface.primaryContainer,
              color: theme.palette.surface.onPrimaryContainer,
              opacity: isLoading ? 0.5 : 1,
              "& img": {
                objectFit,
                padding: objectFit === "contain" ? "10px" : 0,
              },
              "&:hover": { opacity: 0.85 },
            })}
          >
            {!currentPreview &&
              (fallbackText || <AddAPhotoIcon sx={{ fontSize: 36 }} />)}
          </Avatar>
        </Box>
        {isLoading && (
          <CircularProgress
            size={28}
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              mt: "-14px",
              ml: "-14px",
              pointerEvents: "none",
            }}
          />
        )}
        <input
          ref={fileInputRef}
          type="file"
          id={`file-input-${name}`}
          accept="image/*"
          tabIndex={-1}
          aria-hidden="true"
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
          onChange={onFileChange}
        />
      </Box>

      {allowRemove && currentPreview && (
        <Button
          type="button"
          size="small"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => onChange(null)}
          disabled={isLoading}
          sx={{ mt: 1 }}
        >
          {t("custom.remove_picture")}
        </Button>
      )}

      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{dialogTitle || t("custom.edit_icon")}</DialogTitle>
        <DialogContent sx={{ height: 400, position: "relative", p: 0 }}>
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              cropShape="round"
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
            <Button type="button" onClick={() => setIsDialogOpen(false)}>
              {t("custom.cancel")}
            </Button>
            <Button type="button" variant="contained" onClick={handleSaveCrop}>
              {t("custom.apply")}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ImageEditor;
