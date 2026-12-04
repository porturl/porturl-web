import { Avatar, Box, Card, Divider, Typography } from "@mui/material";
import {
  defaultDropAnimationSideEffects,
  DragOverlay,
} from "@dnd-kit/core";
import { dragOverlayAppSx, dragOverlayCategorySx } from "./Dashboard.styles";
import type { ActiveDragData } from "./types";

const dropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: "0.5",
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
}) => (
  <DragOverlay dropAnimation={dropAnimation}>
    {activeId ? (
      activeId.startsWith("cat-") ? (
        <Box sx={dragOverlayCategorySx}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, color: "primary.main" }}
          >
            {activeData?.category?.name}
          </Typography>
          <Divider sx={{ my: 1 }} />
        </Box>
      ) : (
        <Card variant="outlined" sx={dragOverlayAppSx}>
          <Avatar
            src={activeData?.app?.iconUrl}
            sx={{ width: 40, height: 40, mr: 2 }}
          >
            {activeData?.app?.name?.[0]}
          </Avatar>
          <Typography variant="subtitle2" noWrap>
            {activeData?.app?.name}
          </Typography>
        </Card>
      )
    ) : null}
  </DragOverlay>
);
