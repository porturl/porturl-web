import { useTranslation } from "react-i18next";
import {
  Avatar,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import type { User } from "../../api/client";
import type { SortField, SortOrder } from "./types";

interface UserTableProps {
  users: User[];
  total: number;
  page: number;
  rowsPerPage: number;
  orderBy: SortField;
  order: SortOrder;
  onSort: (field: SortField) => void;
  onPageChange: (nextPage: number) => void;
  onRowsPerPageChange: (nextSize: number) => void;
  onRowClick: (id: number) => void;
  canDelete: (user: User) => boolean;
  onDeleteClick: (user: User) => void;
}

export const UserTable = ({
  users,
  total,
  page,
  rowsPerPage,
  orderBy,
  order,
  onSort,
  onPageChange,
  onRowsPerPageChange,
  onRowClick,
  canDelete,
  onDeleteClick,
}: UserTableProps) => {
  const { t } = useTranslation();

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={orderBy === "id"}
                  direction={orderBy === "id" ? order : "asc"}
                  onClick={() => onSort("id")}
                >
                  {t("resources.users.fields.id")}
                </TableSortLabel>
              </TableCell>
              <TableCell>{t("resources.users.fields.avatarUrl")}</TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === "username"}
                  direction={orderBy === "username" ? order : "asc"}
                  onClick={() => onSort("username")}
                >
                  {t("resources.users.fields.username")}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === "email"}
                  direction={orderBy === "email" ? order : "asc"}
                  onClick={() => onSort("email")}
                >
                  {t("resources.users.fields.email")}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === "providerUserId"}
                  direction={orderBy === "providerUserId" ? order : "asc"}
                  onClick={() => onSort("providerUserId")}
                >
                  {t("resources.users.fields.providerUserId")}
                </TableSortLabel>
              </TableCell>
              <TableCell align="right" sx={{ width: 80 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow
                key={user.id}
                hover
                sx={{ cursor: "pointer" }}
                onClick={() => user.id !== undefined && onRowClick(user.id)}
              >
                <TableCell>{user.id}</TableCell>
                <TableCell>
                  <Avatar
                    src={user.imageUrl}
                    alt={user.username}
                    sx={{ width: 40, height: 40 }}
                  >
                    {user.username?.[0]}
                  </Avatar>
                </TableCell>
                <TableCell>{user.username}</TableCell>
                <TableCell>
                  {user.email ? (
                    <a
                      href={`mailto:${user.email}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {user.email}
                    </a>
                  ) : null}
                </TableCell>
                <TableCell>{user.providerUserId}</TableCell>
                <TableCell align="right">
                  {canDelete(user) ? (
                    <IconButton
                      size="small"
                      color="error"
                      aria-label={t("action.delete")}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteClick(user);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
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
