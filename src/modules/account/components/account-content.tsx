"use client";
import { useTranslations } from "next-intl";
import { UserRound, MapPin, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";
import { useAccount } from "@/modules/account/hooks/use-account";
import { ProfileForm } from "@/modules/account/components/profile-form";
import { AddressBook } from "@/modules/account/components/address-book";
export function AccountContent() {
  const t = useTranslations("Account"), account = useAccount();
  if (!account.isLoaded) return <p role="status" className="mt-8 text-muted-foreground">{t("loading")}</p>;
  if (!account.user) return <Link href="/login">{t("signIn")}</Link>;
  const user = account.user;
  return <div className="mt-10 grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]"><aside className="lg:sticky lg:top-24"><div className="flex size-14 items-center justify-center rounded-full bg-muted text-xl font-semibold">{(user.firstName || user.primaryEmailAddress?.emailAddress || "").slice(0, 1).toUpperCase()}</div><p className="mt-4 truncate font-semibold">{user.fullName || user.primaryEmailAddress?.emailAddress}</p><p className="mt-1 text-sm text-muted-foreground">{t("intro")}</p><nav aria-label={t("navigation")} className="mt-6 flex flex-wrap gap-2 lg:flex-col"><a href="#profile" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm hover:bg-muted"><UserRound className="size-4" />{t("profile")}</a><a href="#addresses" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm hover:bg-muted"><MapPin className="size-4" />{t("addresses")}</a><Link href="/orders" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm hover:bg-muted"><ArrowUpRight className="size-4" />{t("orders")}</Link></nav><Button variant="ghost" disabled={account.busy} onClick={() => { void account.signOut(); }} className="mt-4">{t("signOut")}</Button></aside><div className="min-w-0 space-y-6">{account.status && <p role={account.status === "error" ? "alert" : "status"} className="rounded-lg border border-border p-4 text-sm">{t(account.status)}</p>}<ProfileForm key={user.id} firstName={user.firstName || ""} lastName={user.lastName || ""} email={user.primaryEmailAddress?.emailAddress || ""} busy={account.busy} save={account.saveProfile} /><AddressBook addresses={account.addresses} busy={account.busy} save={account.saveAddress} remove={account.deleteAddress} setDefault={account.setDefault} /></div></div>;
}
