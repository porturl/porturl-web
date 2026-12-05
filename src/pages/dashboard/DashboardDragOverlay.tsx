import {
  alpha,
  Box,
  Card,
  Chip,
  Typography,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import {
  defaultDropAnimationSideEffects,
  DragOverlay,
} from "@dnd-kit/core";
import { AppAvatar } from "../../components/AppAvatar";
import { useAppTheme } from "../../theme";
import {
  categoryHeaderSx,
  dragOverlayAppSx,
  dragOverlayCategorySx,
} from "./Dashboard.styles";
import type { ActiveDragData } from "./types";

const dropAnimation = {
  duration: 200,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0.4",
      },
    },
  }),
};

export const DashboardDragOverlay = ({
  activeId,
  activeData,
}: {
  activeId: string | null;
  activeData: ActiveDragData | null;
}) => {
  const { translucentAppBackground } = useAppTheme();
  const category = activeData?.category;
  const previewApps = category?.applications?.slice(0, 6) ?? [];
  const remainingCount =
    (category?.applications?.length ?? 0) - previewApps.length;

  return (
    <DragOverlay dropAnimation={dropAnimation}>
      {activeId && activeData ? (
        activeData.type === "category" && category ? (
          <Box sx={dragOverlayCategorySx}>
            <Box sx={categoryHeaderSx}>
              <DragIndicatorIcon
                fontSize="small"
                sx={(theme) => ({
                  color: alpha(theme.palette.surface.onPrimaryContainer, 0.78),
                })}
              />
              <Typography
                variant="h6"
                sx={(theme) => ({
                  fontWeight: 600,
                  color: theme.palette.surface.onPrimaryContainer,
                  fontSize: "1.05rem",
                })}
                noWrap
              >
                {category.name}
              </Typography>
              {category.applications.length > 0 && (
                <Chip
                  label={category.applications.length}
                  size="small"
                  sx={(theme) => ({
                    ml: "auto",
                    height: 22,
                    fontWeight: 600,
                    bgcolor: alpha(
                      theme.palette.surface.onPrimaryContainer,
                      0.14,
                    ),
                    color: theme.palette.surface.onPrimaryContainer,
                  })}
                />
              )}
            </Box>
            <Box sx={{ p: 2 }}>
              {previewApps.length > 0 ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    gap: 1,
                  }}
                >
                  {previewApps.map((app) => (
                    <Box
                      key={app.id}
                      sx={(theme) => ({
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        p: 1,
                        borderRadius: "12px",
                        bgcolor: translucentAppBackground
                          ? "transparent"
                          : theme.palette.surface.card,
                        border: translucentAppBackground ? "none" : "1px solid",
                        borderColor: theme.palette.surface.border,
                      })}
                    >
                      <AppAvatar
                        name={app.name}
                        iconUrl={app.iconUrl}
                        size={28}
                        sx={{ mb: 0.5 }}
                      />
                      <Typography
                        variant="caption"
                        noWrap
                        sx={{
                          width: "100%",
                          textAlign: "center",
                          fontWeight: 500,
                        }}
                      >
                        {app.name}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", textAlign: "center", py: 1 }}
                >
                  —
                </Typography>
              )}
              {remainingCount > 0 && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", textAlign: "right", mt: 1 }}
                >
                  +{remainingCount}
                </Typography>
              )}
            </Box>
          </Box>
        ) : activeData.type === "application" && activeData.app ? (
          <Card variant="outlined" sx={dragOverlayAppSx}>
            <AppAvatar
              name={activeData.app.name}
              iconUrl={activeData.app.iconUrl}
              size={36}
              sx={{ mr: 1.5 }}
            />
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
              {activeData.app.name}
            </Typography>
          </Card>
        ) : null
      ) : null}
    </DragOverlay>
  );
};
