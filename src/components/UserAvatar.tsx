import { Avatar } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import type { User } from "../api/client";
import { getUserDisplayName, getUserInitials } from "../utils/userDisplay";

interface UserAvatarProps {
  user?: User | null;
  size?: number;
  fallbackName?: string;
  fallbackSrc?: string;
}

export const UserAvatar = ({
  user,
  size = 40,
  fallbackName,
  fallbackSrc,
}: UserAvatarProps) => {
  const initials =
    getUserInitials(user) || (fallbackName?.trim().charAt(0).toUpperCase() ?? "");
  const alt = getUserDisplayName(user) || fallbackName || "";
  const src = user?.imageUrl ?? fallbackSrc ?? undefined;
  const iconSize = size >= 64 ? 36 : size >= 40 ? 22 : 16;
  const fontSize =
    size >= 96
      ? "2.5rem"
      : size >= 64
        ? "1.75rem"
        : size >= 40
          ? "0.95rem"
          : "0.7rem";

  return (
    <Avatar
      src={src}
      alt={alt}
      sx={(theme) => ({
        width: size,
        height: size,
        fontSize,
        fontWeight: 600,
        bgcolor: theme.palette.surface.primaryContainer,
        color: theme.palette.surface.onPrimaryContainer,
        border: `1.5px solid ${theme.palette.surface.borderStrong}`,
        flexShrink: 0,
        "& img": {
          objectFit: "cover",
        },
      })}
    >
      {initials || <PersonIcon sx={{ fontSize: iconSize }} aria-hidden="true" />}
    </Avatar>
  );
};
