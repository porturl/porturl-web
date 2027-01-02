import type { Category } from "../../api/client";
import type { CroppedImageValue } from "../../components/ImageEditor";

export interface ApplicationUrlFormItem {
  id?: number | null;
  url: string;
  label: string;
  isDefault: boolean;
}

export interface ApplicationFormValues {
  name: string;
  urls: ApplicationUrlFormItem[];
  icon: string | CroppedImageValue | undefined;
  realm: string | null;
  clientId: string | null;
  availableRoles: string[];
  categories: Category[];
}
