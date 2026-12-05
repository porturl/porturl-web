import {
  Avatar,
  Box,
  Card,
  Chip,
  Divider,
  Typography,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import {
  defaultDropAnimationSideEffects,
  DragOverlay,
} from "@dnd-kit/core";
import { dragOverlayAppSx, dragOverlayCategorySx } from "./Dashboard.styles";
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
  const category = activeData?.category;
  const previewApps = category?.applications?.slice(0, 6) ?? [];
  const remainingCount =
    (category?.applications?.length ?? 0) - previewApps.length;

  return (
    <DragOverlay dropAnimation={dropAnimation}>
      {activeId && activeData ? (
        activeData.type === "category" && category ? (
          <Box sx={dragOverlayCategorySx}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <DragIndicatorIcon fontSize="small" color="primary" />
              <Typography
                variant="h6"
                sx={{ fontWeight: 600, color: "primary.main", fontSize: "1.05rem" }}
                noWrap
              >
                {category.name}
              </Typography>
              {category.applications.length > 0 && (
                <Chip
                  label={category.applications.length}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ ml: "auto", height: 22 }}
                />
              )}
            </Box>
            <Divider sx={{ mb: 1.5 }} />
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
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      p: 1,
                      borderRadius: 1.5,
                      bgcolor: "action.hover",
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Avatar
                      src={app.iconUrl}
                      alt={app.name}
                      sx={{ width: 28, height: 28, mb: 0.5, fontSize: "0.75rem" }}
                    >
                      {app.name?.[0]}
                    </Avatar>
                    <Typography
                      variant="caption"
                      noWrap
                      sx={{ width: "100%", textAlign: "center", fontWeight: 500 }}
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
        ) : activeData.type === "application" && activeData.app ? (
          <Card variant="outlined" sx={dragOverlayAppSx}>
            <Avatar
              src={activeData.app.iconUrl}
              sx={{ width: 36, height: 36, mr: 1.5 }}
            >
              {activeData.app.name?.[0]}
            </Avatar>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }} noWrap>
              {activeData.app.name}
            </Typography>
          </Card>
        ) : null
      ) : null}
    </DragOverlay>
  );
};
