"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { locales, localeConfig, type Locale } from "@/app/i18n";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (newLocale: Locale) => {
    const pathnameWithoutLocale = pathname.replace(`/${locale}`, "");

    const newPathname =
      newLocale === "en"
        ? pathnameWithoutLocale || "/"
        : `/${newLocale}${pathnameWithoutLocale || ""}`;

    router.push(newPathname);
  };

  return (
    <Select value={locale} onValueChange={handleChange}>
      <SelectTrigger className="w-[140px]">
        <SelectValue>
          <span className="flex items-center gap-2">
            <span>{localeConfig[locale].flag}</span>
            <span>{localeConfig[locale].label}</span>
          </span>
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        {locales.map((loc) => (
          <SelectItem key={loc} value={loc}>
            <span className="flex items-center gap-2">
              <span>{localeConfig[loc].flag}</span>
              <span>{localeConfig[loc].label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
