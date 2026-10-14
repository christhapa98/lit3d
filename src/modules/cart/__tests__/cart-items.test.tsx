import { beforeEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { CartItems } from "@/modules/cart/components/cart-items";
import { useCartStore } from "@/core/commerce/cart-store";
vi.mock("@/core/hooks/use-cart-quote", () => ({ useCartQuote: () => ({ data: undefined }) }));
vi.mock("@/core/i18n/routing", () => ({ Link: ({ children, href, ...props }: {
        children: React.ReactNode;
        href: string;
    }) => <a href={href} {...props}>{children}</a> }));
beforeEach(() => { cleanup(); useCartStore.getState().clear(); useCartStore.getState().add({ modelId: "12", profileId: "31", title: "Organizer", profileTitle: "PLA profile", image: null, quantity: 1 }); });
describe("Cart interactions", () => {
    it("renders the selected configuration and edits quantity", () => {
        render(<NextIntlClientProvider locale="en" messages={messages}>
        <CartItems />
        </NextIntlClientProvider>);
        expect(screen.getByText("PLA profile")).toBeTruthy();
        fireEvent.change(screen.getByRole("spinbutton", { name: "Quantity for Organizer" }), { target: { value: "3" } });
        expect(useCartStore.getState().items[0].quantity).toBe(3);
    });
    it("removes an item through its accessible button", () => {
        render(<NextIntlClientProvider locale="en" messages={messages}>
        <CartItems />
        </NextIntlClientProvider>);
        fireEvent.click(screen.getByRole("button", { name: "Remove Organizer" }));
        expect(screen.queryByText("Organizer")).toBeNull();
    });
});
