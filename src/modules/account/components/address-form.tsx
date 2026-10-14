"use client";
import { useTranslations } from "next-intl";
import { type SavedAddress } from "@/core/account/address-book";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useAddressForm } from "@/modules/account/hooks/use-address-form";
export function AddressForm({ address, busy, save, cancel }: { address?: SavedAddress; busy: boolean; save: (address: SavedAddress) => Promise<boolean>; cancel: () => void }) {
  const t = useTranslations("Account");
  const { form, isDefault, submit } = useAddressForm(address, save, cancel);
  return <form onSubmit={submit} className="mt-5 rounded-xl border border-border bg-muted/30 p-5"><h3 className="font-medium">{t(address ? "editAddress" : "addAddress")}</h3><div className="mt-5 grid gap-4 sm:grid-cols-2">{(["label", "name", "phone", "street", "district", "city", "landmark"] as const).map(field => <div key={field} className={field === "street" ? "sm:col-span-2" : ""}><Label htmlFor={`address-${field}`}>{t(field)}</Label><Input id={`address-${field}`} type={field === "phone" ? "tel" : "text"} {...form.register(field)} className="mt-2 h-11" aria-invalid={!!form.formState.errors[field]} />{form.formState.errors[field] && <p role="alert" className="mt-2 text-xs text-destructive">{t("invalid")}</p>}</div>)}</div><p className="mt-4 text-sm text-muted-foreground">{t("country")}</p><div className="mt-4 flex items-center gap-2"><Checkbox id="address-default" checked={isDefault} onCheckedChange={value => form.setValue("isDefault", value)} /><Label htmlFor="address-default">{t("useDefault")}</Label></div><div className="mt-5 flex gap-3"><Button type="submit" disabled={busy}>{t(busy ? "saving" : "saveAddress")}</Button><Button type="button" variant="outline" disabled={busy} onClick={cancel}>{t("cancel")}</Button></div></form>;
}
