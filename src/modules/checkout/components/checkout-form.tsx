"use client";
import { QuoteSummary } from "@/components/quote-summary";
import { useTranslations } from "next-intl";
import { useCheckout } from "@/modules/checkout/hooks/use-checkout";
import { errorCode } from "@/core/commerce/client-error";
import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "@/core/i18n/routing";
import { CheckoutInstructions } from "@/modules/checkout/components/checkout-instructions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PreviousDetailsOption } from "@/modules/checkout/components/previous-details-option";
import { ProfileDetailsOption } from "@/modules/checkout/components/profile-details-option";
import { DeliveryAddressFields } from "@/modules/checkout/components/delivery-address-fields";
import { SavedAddressOption } from "@/modules/checkout/components/saved-address-option";
export function CheckoutForm() {
    const commerce = useTranslations("Commerce"), t = useTranslations("Store"), errors = useTranslations("CommerceErrors"), c = useCheckout();
    const fields = [{ key: "name", type: "text", auto: "name" }, { key: "email", type: "email", auto: "email" }, { key: "phone", type: "tel", auto: "tel" }] as const;
    return <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]"><form onSubmit={c.submit} className="min-w-0 space-y-6">
    <fieldset className="grid gap-5 border-t border-border py-6 sm:grid-cols-2 [&>div:last-child]:sm:col-span-2"><legend className="mb-2 pr-4 font-medium">{t("customerDetails")}</legend><ProfileDetailsOption form={c.form} /><PreviousDetailsOption form={c.form} />{fields.map(f => <div key={f.key}>
        <Label htmlFor={f.key}>{t(f.key)}</Label>
        <Input id={f.key} type={f.type} autoComplete={f.auto} {...c.form.register(f.key)} className="mt-2 h-11" aria-invalid={!!c.form.formState.errors[f.key]}/>{c.form.formState.errors[f.key] && <p role="alert" className="mt-2 text-xs text-destructive">{t("invalidField")}</p>}</div>)}<div>
    <Label htmlFor="notes">{t("notes")}</Label>
    <Textarea id="notes" maxLength={500} {...c.form.register("notes")} className="mt-2"/>
    </div>
    </fieldset>
    {c.quote.data?.fulfillment?.paymentMethod === "cash_delivery" && <><SavedAddressOption form={c.form} /><DeliveryAddressFields form={c.form} cities={c.quote.data.fulfillment.deliveryCities || []} nationwide={c.quote.data.fulfillment.deliveryCoverage === "nepal"} /></>}
    {c.quote.error ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">{errors(errorCode(c.quote.error))}</p> : <CheckoutInstructions fulfillment={c.quote.data?.fulfillment} />}
    {c.quote.data?.fulfillment && <div className="flex items-start gap-3"><Checkbox id="accepted-policies" checked={c.acceptedPolicies} onCheckedChange={c.setAcceptedPolicies} /><Label htmlFor="accepted-policies" className="text-sm leading-relaxed">{commerce("acceptPolicies")} <Link href="/support" target="_blank" className="underline">{commerce("viewPolicies")}</Link></Label></div>}
    {c.quote.data?.deliveryUnavailable && <p role="alert" className="text-sm text-destructive">{errors("DELIVERY_UNAVAILABLE")}</p>}
    {c.quote.data && !c.quote.data.commerceEnabled && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">{commerce("salesPausedCheckout")}</p>}
    {c.quote.data?.commerceEnabled && !c.acceptedPolicies && <p role="status" className="text-sm text-muted-foreground">{commerce("acceptPoliciesToOrder")}</p>}
    {c.mutation.error && <p role="alert" className="text-sm text-destructive">{errors(errorCode(c.mutation.error))}</p>}<Button type="submit" disabled={!c.acceptedPolicies || !c.quote.data?.commerceEnabled || c.quote.data?.deliveryFeePending || c.quote.isFetching || c.mutation.isPending} className="h-12 w-full">{t(c.mutation.isPending ? "placingOrder" : "placeOrder")}</Button>
    <p className="text-xs leading-relaxed text-muted-foreground">{t("unpaidNote")}</p>
    </form><QuoteSummary quote={c.quote} /></div>;
}
