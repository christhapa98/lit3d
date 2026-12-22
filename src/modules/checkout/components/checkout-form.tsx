"use client";
import { QuoteSummary } from "@/components/quote-summary";
import type { Checkout } from "@/modules/checkout/hooks/use-checkout";
import { CheckoutInstructions } from "@/modules/checkout/components/checkout-instructions";
import { ContactFields } from "@/modules/checkout/components/contact-fields";
import { DeliveryAddressFields } from "@/modules/checkout/components/delivery-address-fields";
import { PlaceOrder } from "@/modules/checkout/components/place-order";
import { PolicyConsent } from "@/modules/checkout/components/policy-consent";
import { SavedAddressOption } from "@/modules/checkout/components/saved-address-option";
export function CheckoutForm({ checkout }: { checkout: Checkout }) {
    const { form, quote } = checkout, fulfillment = quote.data?.fulfillment;
    return <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
    <form noValidate onSubmit={checkout.submit} className="min-w-0 space-y-6">
        <ContactFields form={form} />
        {fulfillment?.paymentMethod === "cash_delivery" && <>
            <SavedAddressOption form={form} />
            <DeliveryAddressFields form={form} cities={fulfillment.deliveryCities || []} nationwide={fulfillment.deliveryCoverage === "nepal"} />
        </>}
        {quote.data && !quote.error && <CheckoutInstructions fulfillment={fulfillment} />}
        {fulfillment && <PolicyConsent accepted={checkout.acceptedPolicies} onAccept={checkout.setAcceptedPolicies} missing={checkout.policiesMissing} />}
        <PlaceOrder checkout={checkout} />
    </form>
    <QuoteSummary quote={quote} showReviewLink />
    </div>;
}
