import type { CroppedImageValue } from "../../components/ImageEditor";

export interface UserFormValues {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string | CroppedImageValue | null;
}

export type CreateUserFormValues = UserFormValues;
export type EditUserFormValues = UserFormValues;
