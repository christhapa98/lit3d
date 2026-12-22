import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

// English only. The [locale] segment stays so next-intl keeps working; URLs carry no prefix.
export const routing = defineRouting({
  locales: ["en"],
  defaultLocale: "en",
  localePrefix: "never",
});

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
