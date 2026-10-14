import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../messages/en.json";
import { MobileMenu } from "@/components/mobile-menu";
vi.mock("@/components/locale-switcher", () => ({ LocaleSwitcher: () => <select aria-label="Language"><option>English</option></select> }));
vi.mock("@/components/theme-toggle", () => ({ ThemeToggle: () => <button>Switch to dark mode</button> }));
afterEach(cleanup);
function menu() {
  render(<NextIntlClientProvider locale="en" messages={messages}>
    <MobileMenu><nav><a href="#orders">Orders</a><a href="#account">Account</a></nav></MobileMenu>
  </NextIntlClientProvider>);
}

describe("Mobile navigation", () => {
  it("opens a labeled dialog with orders, account, language, and theme controls", async () => {
    menu();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(await screen.findByRole("dialog", { name: "Navigation" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Orders" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Account" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Language" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
  it("closes after selecting a navigation link", async () => {
    menu();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    fireEvent.click(await screen.findByRole("link", { name: "Orders" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
