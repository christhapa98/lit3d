import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../messages/en.json";
import { LocaleSwitcher } from "@/components/locale-switcher";
const mocks = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("@/core/i18n/routing", () => ({ useRouter: () => ({ replace: mocks.replace }), usePathname: () => "/shop", routing: { locales: ["en", "es", "fr", "de", "ja"] } }));
afterEach(() => { cleanup(); window.history.replaceState({}, "", "/"); });

describe("Language selection", () => {
  it("preserves search, sorting, and the anchor while switching locale", () => {
    window.history.replaceState({}, "", "/en/shop?q=tray&sort=newUploads#results");
    render(<NextIntlClientProvider locale="en" messages={messages}><LocaleSwitcher /></NextIntlClientProvider>);
    fireEvent.change(screen.getByRole("combobox", { name: "Language" }), { target: { value: "fr" } });
    expect(mocks.replace).toHaveBeenCalledWith("/shop?q=tray&sort=newUploads#results", { locale: "fr" });
  });
});
