import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import { useApi } from "../api/ApiContext";
import type { IconCatalogEntry } from "../api/client";

interface IconPickerDialogProps {
  open: boolean;
  initialQuery?: string;
  onSelect: (entry: IconCatalogEntry) => void;
  onClose: () => void;
}

export const IconPickerDialog = ({
  open,
  initialQuery = "",
  onSelect,
  onClose,
}: IconPickerDialogProps) => {
  const { t } = useTranslation();
  const { imageApi } = useApi();
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  const { data: icons = [], isFetching } = useQuery({
    queryKey: ["iconCatalog", debouncedQuery],
    queryFn: () =>
      imageApi.searchIcons({
        q: debouncedQuery || undefined,
        limit: 48,
      }),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t("custom.select_icon")}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <TextField
          autoFocus
          fullWidth
          size="small"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("custom.search_icons_placeholder")}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: query ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setQuery("")}
                    aria-label={t("custom.cancel")}
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />

        <Box sx={{ minHeight: 280, maxHeight: 400, overflowY: "auto", pr: 0.5 }}>
          {isFetching ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: 240,
              }}
            >
              <CircularProgress size={28} />
            </Box>
          ) : icons.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: 240,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {t("custom.no_icons_found")}
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(92px, 1fr))",
                gap: 1.25,
              }}
            >
              {icons.map((entry) => (
                <ButtonBase
                  key={entry.reference ?? entry.name}
                  onClick={() => onSelect(entry)}
                  sx={(theme) => ({
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 0.75,
                    p: 1.25,
                    borderRadius: "12px",
                    border: "1px solid",
                    borderColor: theme.palette.surface.border,
                    bgcolor: theme.palette.surface.card,
                    transition: "border-color 0.15s ease, transform 0.15s ease",
                    "&:hover": {
                      borderColor: theme.palette.primary.main,
                      transform: "translateY(-1px)",
                    },
                  })}
                >
                  <Box
                    component="img"
                    src={entry.previewUrl}
                    alt={entry.name ?? entry.reference ?? ""}
                    loading="lazy"
                    sx={{
                      width: 40,
                      height: 40,
                      objectFit: "contain",
                    }}
                  />
                  <Typography
                    variant="caption"
                    noWrap
                    sx={{ width: "100%", textAlign: "center", fontWeight: 500 }}
                  >
                    {entry.name ?? entry.reference}
                  </Typography>
                </ButtonBase>
              ))}
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t("custom.cancel")}</Button>
      </DialogActions>
    </Dialog>
  );
};
