// app/i18n.ts
import { getRequestConfig } from "next-intl/server";

/* ----------------------------------------
   1. Supported locales
---------------------------------------- */
export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/* ----------------------------------------
   2. Locale UI metadata (names + flags)
---------------------------------------- */
export const localeConfig: Record<
  Locale,
  {
    label: string;
    flag: string;
  }
> = {
  en: {
    label: "English",
    flag: "🇺🇸",
  },
  fr: {
    label: "Français",
    flag: "🇫🇷",
  },
  es: {
    label: "Español",
    flag: "🇪🇸",
  },
};

/* ----------------------------------------
   3. next-intl request config
---------------------------------------- */
export default getRequestConfig(async ({ locale }) => {
  const resolvedLocale: Locale = locales.includes(locale as Locale)
    ? (locale as Locale)
    : defaultLocale;

  return {
    locale: resolvedLocale,
    messages: (await import(`./messages/${resolvedLocale}.json`)).default,
  };
});
