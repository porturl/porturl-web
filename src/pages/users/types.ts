export type SortField = "id" | "username" | "email" | "providerUserId";
export type SortOrder = "asc" | "desc";

export interface UserFormValues {
  username: string;
  email: string;
}
