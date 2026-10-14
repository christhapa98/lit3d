import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { SourceState } from "@/components/source-state";
import messages from "../../../messages/en.json";

vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: keyof typeof messages.Store) => messages.Store[key] }));
vi.mock("@/core/i18n/routing", () => ({ Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => <a href={`/en${href}`} {...props}>{children}</a> }));
afterEach(cleanup);

describe("Catalog recovery", () => {
  it("clears an empty search instead of retrying the same query", async () => {
    render(await SourceState({ empty: true, retryHref: "/shop?q=missing" }));
    expect(screen.getByRole("button", { name: "Reset filters" }).getAttribute("href")).toBe("/en/shop");
  });
  it("retries a failed query and offers the physical storefront", async () => {
    render(await SourceState({ retryHref: "/shop?q=tray" }));
    expect(screen.getByRole("button", { name: "Try again" }).getAttribute("href")).toBe("/en/shop?q=tray");
    expect(screen.getByRole("link", { name: messages.Store.buyProducts }).getAttribute("href")).toBe("/en/products");
  });
});
