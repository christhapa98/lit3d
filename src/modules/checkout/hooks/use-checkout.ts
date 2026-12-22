"use client";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { endpoints, BASE_URL } from "@/core/constants/endpoints";
import { checkoutAttempt, clearCheckoutAttempt, type CheckoutAttempt } from "@/core/commerce/checkout-attempt";
import { customerSchema } from "@/core/commerce/order-schema";
import { useCartStore } from "@/core/commerce/cart-store";
import { useCartQuote } from "@/core/hooks/use-cart-quote";
import { useRouter } from "@/core/i18n/routing";
import { checkoutBlock } from "@/modules/checkout/data/checkout-block";
import type { Order } from "@/core/commerce/types";
type Customer = z.infer<typeof customerSchema>;
export type Checkout = ReturnType<typeof useCheckout>;
export function useCheckout() {
    const router = useRouter(), items = useCartStore(s => s.items), clear = useCartStore(s => s.clear);
    const form = useForm<Customer>({ resolver: zodResolver(customerSchema), mode: "onChange", defaultValues: { name: "", email: "", phone: "", notes: "" } });
    const city = useWatch({ control: form.control, name: "deliveryAddress.city" });
    const q = useCartQuote(city);
    const [acceptedPolicy, setAcceptedPolicy] = useState<{ hash?: string; accepted: boolean }>({ accepted: false });
    const [attempted, setAttempted] = useState(false);
    const [placed, setPlaced] = useState(false);
    const acceptedPolicies = acceptedPolicy.accepted && acceptedPolicy.hash === q.data?.policyHash;
    function setAcceptedPolicies(accepted: boolean) { setAcceptedPolicy({ accepted, hash: q.data?.policyHash }); }
    const request = useRef<CheckoutAttempt | undefined>(undefined);
    const block = checkoutBlock({ quote: q.data, error: q.error, isUpdating: q.isUpdating, city });

    const mutation = useMutation({ mutationFn: async (customer: Customer) => {
            if (!acceptedPolicies) throw new Error("POLICIES_REQUIRED");
            if (!q.data?.commerceEnabled) throw new Error("CHECKOUT_NOT_READY");
            const signature = JSON.stringify({ customer, items, total: q.data.totalMinor, policyHash: q.data.policyHash });
            request.current = await checkoutAttempt(signature, request.current);
            const requestId = request.current.id;
            return (await apiClient.post<Order>(endpoints.orders, { customer, requestId, acceptedPolicies, expectedPolicyHash: q.data.policyHash, expectedTotalMinor: q.data.totalMinor, items: items.map(({ modelId, profileId, quantity, sku, color }) => ({ modelId, profileId, quantity, sku, color })) }, { baseUrl: BASE_URL, retries: 0 })).data;
        }, onSuccess: order => { clearCheckoutAttempt(); request.current = undefined; setPlaced(true); clear(); router.push(`/orders/${order.id}`); }, onError: () => { void q.refetch(); } });

    const canSubmit = !!q.data && !block && !q.isUpdating && !mutation.isPending;
    function submit(event?: React.BaseSyntheticEvent) {
        setAttempted(true);
        return form.handleSubmit(customer => {
            if (!acceptedPolicies) { document.getElementById("accepted-policies")?.focus(); return; }
            if (canSubmit && !q.data?.deliveryFeePending) mutation.mutate(customer);
        })(event);
    }
    return { acceptedPolicies, setAcceptedPolicies, policiesMissing: attempted && !acceptedPolicies, block, canSubmit, placed, form, mutation, quote: q, submit };
}
