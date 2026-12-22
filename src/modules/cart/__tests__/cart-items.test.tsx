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
const mocks = vi.hoisted(() => ({ toast: vi.fn() }));
vi.mock("sonner", () => ({ toast: mocks.toast }));
beforeEach(() => { cleanup(); mocks.toast.mockReset(); useCartStore.getState().clear(); useCartStore.getState().add({ modelId: "12", profileId: "31", title: "Organizer", profileTitle: "PLA profile", image: null, quantity: 1 }); });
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
    it("steps quantity and lets the field be cleared while typing", () => {
        render(<NextIntlClientProvider locale="en" messages={messages}><CartItems /></NextIntlClientProvider>);
        const input = screen.getByRole("spinbutton") as HTMLInputElement;
        expect((screen.getByRole("button", { name: "Decrease quantity for Organizer" }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.click(screen.getByRole("button", { name: "Increase quantity for Organizer" }));
        expect(input.value).toBe("2");
        fireEvent.change(input, { target: { value: "" } });
        expect(input.value).toBe("");
        expect(useCartStore.getState().items[0].quantity).toBe(2);
        fireEvent.blur(input);
        expect(input.value).toBe("2");
        fireEvent.change(input, { target: { value: "50" } });
        fireEvent.blur(input);
        expect(useCartStore.getState().items[0].quantity).toBe(20);
    });
    it("restores a removed item with its quantity through undo", () => {
        useCartStore.getState().quantity("12:31", 4);
        render(<NextIntlClientProvider locale="en" messages={messages}><CartItems /></NextIntlClientProvider>);
        fireEvent.click(screen.getByRole("button", { name: "Remove Organizer" }));
        expect(useCartStore.getState().items).toEqual([]);
        mocks.toast.mock.calls[0][1].action.onClick();
        expect(useCartStore.getState().items[0]).toMatchObject({ key: "12:31", quantity: 4 });
    });
});
