"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter, usePathname, routing } from "@/core/i18n/routing";
import { useTransition } from "react";
import { Globe } from "lucide-react";

export function LocaleSwitcher() {
  const locale = useLocale();
  const t = useTranslations("LocaleSwitcher");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function handleSelect(nextLocale: string) {
    const query = window.location.search;
    startTransition(() => {
      router.replace(`${pathname}${query}${window.location.hash}`, { locale: nextLocale });
    });
  }

  return (
    <div className="relative inline-flex h-11 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm">
      <Globe aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <select value={locale} disabled={isPending} onChange={event => handleSelect(event.target.value)}
        aria-label={t("label")} className="h-full min-w-0 cursor-pointer bg-transparent text-xs outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
        {routing.locales.map(code => (
          <option key={code} value={code} className="bg-background text-foreground">
            {t(code)}
          </option>
        ))}
      </select>
    </div>
  );
}
