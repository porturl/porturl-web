import type { Category } from "../../api/client";
import type { CroppedImageValue } from "../../components/ImageEditor";

export interface ApplicationFormValues {
  name: string;
  url: string;
  icon: string | CroppedImageValue | undefined;
  realm: string | null;
  clientId: string | null;
  availableRoles: string[];
  categories: Category[];
}
