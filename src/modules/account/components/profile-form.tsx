"use client";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useProfileForm } from "@/modules/account/hooks/use-profile-form";
export function ProfileForm({ firstName, lastName, email, busy, save }: { firstName: string; lastName: string; email: string; busy: boolean; save: (first: string, last: string) => Promise<boolean> }) {
  const t = useTranslations("Account");
  const { form, submit } = useProfileForm(firstName, lastName, save);
  return <section id="profile" className="rounded-xl border border-border p-6 sm:p-8"><h2 className="text-xl font-semibold tracking-tight">{t("profile")}</h2><p className="mt-2 text-sm text-muted-foreground">{t("profileNote")}</p><form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">{(["firstName", "lastName"] as const).map(field => <div key={field}><Label htmlFor={field}>{t(field)}</Label><Input id={field} autoComplete={field === "firstName" ? "given-name" : "family-name"} {...form.register(field)} className="mt-2 h-11" aria-invalid={!!form.formState.errors[field]} />{form.formState.errors[field] && <p role="alert" className="mt-2 text-sm text-destructive">{t("invalid")}</p>}</div>)}<div className="sm:col-span-2"><Label htmlFor="account-email">{t("email")}</Label><Input id="account-email" value={email} readOnly className="mt-2 h-11 bg-muted" /><p className="mt-2 text-xs text-muted-foreground">{t("emailNote")}</p></div><Button disabled={busy || !form.formState.isDirty} type="submit" className="sm:col-span-2 sm:justify-self-start">{t(busy ? "saving" : "saveProfile")}</Button></form></section>;
}
