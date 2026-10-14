import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SearchForm } from "@/modules/catalog/components/search-form";
const mocks = vi.hoisted(() => ({ locale: vi.fn() }));
vi.mock("next-intl/server", () => ({ getLocale: mocks.locale, getTranslations: async () => (key: string) => key }));
vi.mock("@/core/i18n/routing", () => ({ Link: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>, getPathname: ({ locale, href }: { locale: string; href: string }) => `/${locale}${href}` }));
afterEach(cleanup);

describe("Localized catalog search", () => {
  it.each(["en", "es", "fr", "de", "ja"])("submits search and sort within the %s locale", async locale => {
    mocks.locale.mockResolvedValue(locale);
    const { container } = render(await SearchForm({ keyword: "tray", sort: "newUploads" }));
    expect(container.querySelector("form")?.getAttribute("action")).toBe(`/${locale}/shop`);
    expect(screen.getByRole("textbox", { name: "searchLabel" })).toHaveProperty("value", "tray");
    expect(screen.getByRole("combobox", { name: "sort" })).toHaveProperty("value", "newUploads");
    expect(screen.getByRole("link", { name: "resetFilters" }).getAttribute("href")).toBe("/shop");
  });
});
