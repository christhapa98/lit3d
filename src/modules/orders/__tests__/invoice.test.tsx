import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import type { Order } from "@/core/commerce/types";
import { Invoice } from "@/modules/orders/components/invoice";
const order = { id: "order", invoice_number: "LIT-00000001", created_at: "2026-10-11T00:00:00Z", user_id: "user", status: "received", payment_status: "unpaid", currency: "NPR", total_minor: 65000, customer: { name: "Buyer", email: "buyer@example.com", phone: "9800000000" }, business: { name: "Studio", address: "Kathmandu", email: "studio@example.com" }, lead_days: 3, items: [{ key: "12:31", modelId: "12", profileId: "31", title: "Purchased model", profileTitle: "PLA", image: null, quantity: 2, unitMinor: 32500, totalMinor: 65000, printHours: 2, sourceUrl: "https://makerworld.com/en/models/12", grams: 100, seconds: 3600, materials: ["PLA"], license: "Approved" }] };
describe("Invoice", () => {
    it("uses the saved order snapshot and provides print/PDF output", () => {
        cleanup();
        const print = vi.spyOn(window, "print").mockImplementation(() => { });
        render(<NextIntlClientProvider locale="en" messages={messages}>
        <Invoice order={order}/>
        </NextIntlClientProvider>);
        expect(screen.getByText("LIT-00000001")).toBeTruthy();
        expect(screen.getByText("Purchased model")).toBeTruthy();
        expect(screen.getByText("Unpaid")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Print / save invoice as PDF" }));
        expect(print).toHaveBeenCalledOnce();
        print.mockRestore();
    });
    it("keeps saved tax and delivery fees separate from item prices", () => {
        cleanup();
        const saved = { ...order, total_minor: 73500, tax_minor: 3500, tax_label: "VAT", fulfillment: { paymentMethod: "cash_delivery", deliveryFeeMinor: 5000 } } as Order;
        render(<NextIntlClientProvider locale="en" messages={messages}><Invoice order={saved} /></NextIntlClientProvider>);
        expect(screen.getByText("VAT")).toBeTruthy();
        expect(screen.getByText(messages.Commerce.deliveryFee)).toBeTruthy();
        expect(screen.getByText(/NPR\s735\.00$/)).toBeTruthy();
        expect(screen.getByText(/NPR\s35\.00$/)).toBeTruthy();
        expect(screen.getByText(/NPR\s50\.00$/)).toBeTruthy();
        expect(screen.getAllByRole("columnheader")).toHaveLength(4);
    });
});
