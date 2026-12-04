import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./en";
import { de } from "./de";

const STORAGE_KEY = "porturl-language";
const LEGACY_STORAGE_KEY = "ra-language";

const resources = {
  en: { translation: en },
  de: { translation: de },
} as const;

type SupportedLocale = keyof typeof resources;

const isSupportedLocale = (locale: string): locale is SupportedLocale =>
  locale in resources;

export const getBrowserLocale = (): SupportedLocale => {
  const browserLocale = navigator.language.split("-")[0];
  return isSupportedLocale(browserLocale) ? browserLocale : "en";
};

export const resolveLocale = (setting: string | null): SupportedLocale => {
  if (!setting || setting === "system") {
    return getBrowserLocale();
  }
  return isSupportedLocale(setting) ? setting : "en";
};

export const getLanguageSetting = (): string => {
  return (
    localStorage.getItem(STORAGE_KEY) ||
    localStorage.getItem(LEGACY_STORAGE_KEY) ||
    "system"
  );
};

export const setLanguageSetting = (setting: string): void => {
  localStorage.setItem(STORAGE_KEY, setting);
  void i18n.changeLanguage(resolveLocale(setting));
};

export const availableLocales = [
  { locale: "en", name: "English" },
  { locale: "de", name: "Deutsch" },
];

void i18n.use(initReactI18next).init({
  resources,
  lng: resolveLocale(getLanguageSetting()),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
