import { useTranslation } from "react-i18next";
import {
  alpha,
  Box,
  Card,
  CardActionArea,
  IconButton,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import type { User } from "../../api/client";
import { getUserFullName } from "../../utils/userDisplay";
import { UserAvatar } from "./UserAvatar";

interface UserListItemProps {
  user: User;
  isCurrent: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export const UserListItem = ({
  user,
  isCurrent,
  isSelected,
  onSelect,
  onDelete,
}: UserListItemProps) => {
  const { t } = useTranslation();
  const fullName = getUserFullName(user);
  const primaryLabel = fullName || user.username || "";
  const secondaryLabel = fullName
    ? [user.username, user.email].filter(Boolean).join(" · ")
    : (user.email ?? "");

  const idLabel =
    user.id !== undefined
      ? `ID: ${user.id}${isCurrent ? ` (${t("custom.you")})` : ""}`
      : isCurrent
        ? `(${t("custom.you")})`
        : "";

  return (
    <Card
      variant="outlined"
      sx={(theme) => {
        const containerBg = isSelected
          ? theme.palette.surface.primaryContainer
          : isCurrent
            ? theme.palette.surface.secondaryContainer
            : theme.palette.surface.card;
        const borderColor = isSelected
          ? theme.palette.primary.main
          : theme.palette.surface.border;

        return {
          display: "flex",
          alignItems: "center",
          backgroundColor: containerBg,
          borderColor,
          transition: theme.transitions.create(
            ["background-color", "border-color"],
            { duration: theme.transitions.duration.short },
          ),
        };
      }}
    >
      <CardActionArea
        onClick={onSelect}
        aria-current={isSelected ? "true" : undefined}
        sx={(theme) => ({
          flex: 1,
          minWidth: 0,
          px: 2,
          py: 1.5,
          borderRadius: 0,
          "&:hover": {
            backgroundColor: isSelected
              ? alpha(theme.palette.primary.main, 0.08)
              : theme.palette.action.hover,
          },
        })}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            minWidth: 0,
          }}
        >
          <UserAvatar user={user} size={40} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              noWrap
              sx={(theme) => ({
                color: isSelected
                  ? theme.palette.surface.onPrimaryContainer
                  : isCurrent
                    ? theme.palette.surface.onSecondaryContainer
                    : theme.palette.text.primary,
                lineHeight: 1.3,
              })}
            >
              {primaryLabel}
            </Typography>
            {secondaryLabel ? (
              <Typography
                variant="body2"
                noWrap
                sx={(theme) => ({
                  color: isSelected
                    ? alpha(theme.palette.surface.onPrimaryContainer, 0.78)
                    : isCurrent
                      ? alpha(theme.palette.surface.onSecondaryContainer, 0.78)
                      : theme.palette.text.secondary,
                })}
              >
                {secondaryLabel}
              </Typography>
            ) : null}
            {idLabel ? (
              <Typography
                variant="caption"
                component="div"
                noWrap
                sx={(theme) => ({
                  color: isSelected
                    ? alpha(theme.palette.surface.onPrimaryContainer, 0.72)
                    : isCurrent
                      ? alpha(theme.palette.surface.onSecondaryContainer, 0.72)
                      : theme.palette.text.secondary,
                })}
              >
                {idLabel}
              </Typography>
            ) : null}
          </Box>
        </Box>
      </CardActionArea>

      {!isCurrent ? (
        <Box sx={{ pr: 1 }}>
          <IconButton
            color="error"
            aria-label={t("custom.delete_user_aria", {
              username: user.username ?? String(user.id ?? ""),
            })}
            onClick={onDelete}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      ) : null}
    </Card>
  );
};
