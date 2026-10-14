"use client";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ProfileSort } from "@/modules/model/data/profile-browser";
import type { useProfileBrowser } from "@/modules/model/hooks/use-profile-browser";
export function ProfileFilters({ browser }: { browser: ReturnType<typeof useProfileBrowser> }) {
  const t = useTranslations("Store");
  function changeSort(value: ProfileSort | null) { if (value) browser.changeSort(value); }
  function changePrinter(value: string | null) { browser.changePrinter(value || ""); }
  return <div className="space-y-3">
    <Label htmlFor="profile-search" className="sr-only">{t("searchFiles")}</Label>
    <Input id="profile-search" type="search" placeholder={t("searchFiles")} value={browser.query} onChange={event => browser.changeQuery(event.target.value)} className="h-11 rounded-md" />
    <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
      <div><Label htmlFor="printer-filter" className="mb-1.5 text-xs text-muted-foreground">{t("printer")}</Label>
        <Select value={browser.printer} onValueChange={changePrinter}>
          <SelectTrigger id="printer-filter" className="w-full rounded-md data-[size=default]:h-11"><SelectValue>{browser.printer || t("allPrinters")}</SelectValue></SelectTrigger>
          <SelectContent><SelectItem value="">{t("allPrinters")}</SelectItem>{browser.printers.map(printer => <SelectItem key={printer} value={printer}>{printer}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div><Label htmlFor="profile-sort" className="mb-1.5 text-xs text-muted-foreground">{t("sortFiles")}</Label>
        <Select value={browser.sort} onValueChange={changeSort}>
          <SelectTrigger id="profile-sort" className="w-full rounded-md data-[size=default]:h-11"><SelectValue>{t(browser.sort === "time" ? "fastestPrint" : browser.sort === "rating" ? "highestRated" : "recommended")}</SelectValue></SelectTrigger>
          <SelectContent><SelectItem value="recommended">{t("recommended")}</SelectItem><SelectItem value="time">{t("fastestPrint")}</SelectItem><SelectItem value="rating">{t("highestRated")}</SelectItem></SelectContent>
        </Select>
      </div>
    </div>
  </div>;
}
