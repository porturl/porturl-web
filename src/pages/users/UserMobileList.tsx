import { useTranslation } from "react-i18next";
import {
  Avatar,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Paper,
  TablePagination,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import type { User } from "../../api/client";

interface UserMobileListProps {
  users: User[];
  total: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (nextPage: number) => void;
  onRowsPerPageChange: (nextSize: number) => void;
  onRowClick: (id: number) => void;
  canDelete: (user: User) => boolean;
  onDeleteClick: (user: User) => void;
}

export const UserMobileList = ({
  users,
  total,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onRowClick,
  canDelete,
  onDeleteClick,
}: UserMobileListProps) => {
  const { t } = useTranslation();

  return (
    <Paper variant="outlined">
      <List disablePadding>
        {users.map((user) => (
          <ListItem
            key={user.id}
            disablePadding
            divider
            secondaryAction={
              canDelete(user) ? (
                <IconButton
                  edge="end"
                  color="error"
                  aria-label={t("action.delete")}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteClick(user);
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              ) : null
            }
          >
            <ListItemButton
              onClick={() => user.id !== undefined && onRowClick(user.id)}
            >
              <ListItemAvatar>
                <Avatar src={user.imageUrl} alt={user.username}>
                  {user.username?.[0]}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={user.username}
                secondary={user.email || String(user.id ?? "")}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <TablePagination
        component="div"
        count={total}
        page={page}
        onPageChange={(_e, nextPage) => onPageChange(nextPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) =>
          onRowsPerPageChange(Number.parseInt(e.target.value, 10))
        }
        rowsPerPageOptions={[5, 10, 25, 50]}
      />
    </Paper>
  );
};
