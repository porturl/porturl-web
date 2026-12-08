import { Avatar } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import type { User } from "../../api/client";

interface UserAvatarProps {
  user?: User | null;
  size?: number;
}

export const UserAvatar = ({ user, size = 40 }: UserAvatarProps) => {
  const initialSource = user?.username?.trim() || user?.email?.trim() || "";
  const initial = initialSource.charAt(0).toUpperCase();
  const iconSize = size >= 64 ? 36 : size >= 40 ? 22 : 18;
  const fontSize = size >= 64 ? "2rem" : size >= 40 ? "1rem" : "0.875rem";

  return (
    <Avatar
      src={user?.imageUrl ?? undefined}
      alt={user?.username ?? ""}
      sx={(theme) => ({
        width: size,
        height: size,
        fontSize,
        fontWeight: 600,
        bgcolor: theme.palette.surface.primaryContainer,
        color: theme.palette.surface.onPrimaryContainer,
        border: `1.5px solid ${theme.palette.surface.borderStrong}`,
        flexShrink: 0,
      })}
    >
      {initial || <PersonIcon sx={{ fontSize: iconSize }} aria-hidden="true" />}
    </Avatar>
  );
};
