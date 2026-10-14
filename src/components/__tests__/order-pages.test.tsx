import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { OrderPages } from "@/components/order-pages";
import en from "../../../messages/en.json";
describe("Order pagination", () => {
  it("prevents navigation beyond available pages and navigates older orders", () => {
    const onPage = vi.fn();
    const { rerender } = render(<NextIntlClientProvider locale="en" messages={en}><OrderPages page={1} hasNext onPage={onPage} pending={false} /></NextIntlClientProvider>);
    expect((screen.getByRole("button", { name: "Previous orders" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next orders" })); expect(onPage).toHaveBeenCalledWith(2);
    rerender(<NextIntlClientProvider locale="en" messages={en}><OrderPages page={2} hasNext={false} onPage={onPage} pending={false} /></NextIntlClientProvider>);
    expect((screen.getByRole("button", { name: "Next orders" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Previous orders" })); expect(onPage).toHaveBeenCalledWith(1);
  });
});
