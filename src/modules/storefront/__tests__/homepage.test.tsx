import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createTranslator, NextIntlClientProvider } from "next-intl";
import en from "../../../../messages/en.json";
import es from "../../../../messages/es.json";
import fr from "../../../../messages/fr.json";
import de from "../../../../messages/de.json";
import ja from "../../../../messages/ja.json";
import { StoreHero } from "@/modules/storefront/components/store-hero";
import { CollectionNavigation } from "@/modules/storefront/components/collection-navigation";
import { CollectionProduct } from "@/modules/storefront/components/collection-product";
import { OrderingFaq } from "@/modules/storefront/components/ordering-faq";
import { ProcessSection } from "@/modules/storefront/components/process-section";

const state = vi.hoisted(() => ({ locale: "en" as "en" | "es" | "fr" | "de" | "ja" }));
const messages = { en, es, fr, de, ja };
vi.mock("next-intl/server", () => ({
  getLocale: async () => state.locale,
  getTranslations: async (namespace: "Storefront" | "Store") => createTranslator({ locale: state.locale, messages: messages[state.locale], namespace }),
}));
vi.mock("@/core/i18n/routing", () => ({
  Link: ({ children, href, ...props }: React.ComponentProps<"a"> & { prefetch?: boolean }) => {
    delete props.prefetch;
    return <a href={`/${state.locale}${href}`} {...props}>{children}</a>;
  },
}));
vi.mock("next/image", () => ({ default: ({ src, alt }: { src: string; alt: string }) => <span role="img" aria-label={alt} data-src={src} /> }));
beforeEach(() => { state.locale = "en"; });
afterEach(cleanup);

describe("Studio homepage", () => {
  it.each(["en", "es", "fr", "de", "ja"] as const)("offers localized shopping and ordering paths in %s", async locale => {
    state.locale = locale;
    const t = messages[locale].Storefront;
    render(await StoreHero());
    expect(screen.getByRole("heading", { level: 1 }).textContent?.trim()).toBe(t.heroTitle);
    expect(screen.getByText(t.browseModels).closest("a")?.getAttribute("href")).toBe(`/${locale}/shop`);
    expect(screen.getByRole("link", { name: t.orderingLink }).getAttribute("href")).toBe(`/${locale}/#process`);
    expect(screen.getByRole("img").getAttribute("data-src")).toBe("/print-studio-still-life.webp");
  });
  it("links each collection to a relevant model search", async () => {
    render(await CollectionNavigation());
    expect(screen.getByRole("link", { name: /Desk & workspace/ }).getAttribute("href")).toBe("/en/shop?q=desk%20organizer");
    expect(screen.getByRole("link", { name: /Projects & repairs/ }).getAttribute("href")).toBe("/en/shop?q=tool");
    expect(screen.getAllByRole("link")).toHaveLength(4);
  });
  it("omits creator attribution and shows purchase approval status", async () => {
    const model = { id: "12", title: "Desk tray", slug: "tray", creator: "Independent maker", image: null, downloads: 10, likes: 2, offer: { configured: true, approved: false } };
    render(<NextIntlClientProvider locale="en" messages={en}>{await CollectionProduct({ model })}</NextIntlClientProvider>);
    expect(screen.getByRole("link", { name: "Desk tray" }).getAttribute("href")).toBe("/en/models/12");
    expect(screen.queryByText("By Independent maker")).toBeNull();
    expect(screen.getByText("Awaiting print approval")).toBeTruthy();
  });
  it("renders a streamed price slot in place of the listing offer", async () => {
    const model = { id: "12", title: "Desk tray", slug: "tray", creator: "Maker", image: null, downloads: 10, likes: 2, offer: { configured: true, approved: false } };
    render(<NextIntlClientProvider locale="en" messages={en}>{CollectionProduct({ model, children: <p>Streamed price</p> })}</NextIntlClientProvider>);
    expect(screen.getByText("Streamed price")).toBeTruthy();
    expect(screen.queryByText("Awaiting print approval")).toBeNull();
  });
  it("explains review and fulfillment before production", async () => {
    const { container } = render(await ProcessSection());
    expect(container.querySelector("#process")).toBeTruthy();
    expect(screen.getByText(en.Storefront.paymentNote)).toBeTruthy();
    expect(screen.getByText(en.Storefront.collectText)).toBeTruthy();
  });
  it("lets customers expand pricing and approval answers", async () => {
    render(await OrderingFaq());
    const pricing = screen.getByText(en.Storefront.priceQuestion);
    const details = pricing.closest("details");
    expect(details?.hasAttribute("open")).toBe(false);
    fireEvent.click(pricing);
    expect(details?.hasAttribute("open")).toBe(true);
    expect(screen.getByText(en.Storefront.priceAnswer)).toBeTruthy();
    fireEvent.click(pricing);
    expect(details?.hasAttribute("open")).toBe(false);
  });
});
