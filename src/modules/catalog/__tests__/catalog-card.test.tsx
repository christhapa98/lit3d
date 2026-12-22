import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { CatalogCard } from "@/modules/catalog/components/catalog-card";
import type { CatalogOffer, ModelSummary } from "@/core/commerce/types";
vi.mock("@/core/i18n/routing", () => ({ Link: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
const mocks = vi.hoisted(() => ({ offer: vi.fn() }));
vi.mock("@/modules/catalog/data/catalog-api", () => ({ getCatalogOffer: mocks.offer }));

let scrollNear: () => void;
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) { scrollNear = () => callback([{ isIntersecting: true }]); }
    observe() {}
    disconnect() {}
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const model: ModelSummary = { id: "12", title: "Desk tray", slug: "tray", image: null, creator: "Maker", downloads: 0, likes: 0, offer: { approved: true, configured: true } };
const priced: CatalogOffer = { approved: true, configured: true, estimate: { unitMinor: 32500, materials: ["PLA"], printHours: 1, leadDays: 3 } };
const card = (offer?: Promise<CatalogOffer>, value = model) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } })}>
    <NextIntlClientProvider locale="en" messages={messages}><CatalogCard model={value} priority={false} offer={offer} /></NextIntlClientProvider>
  </QueryClientProvider>,
);

describe("Catalog card", () => {
  it("shows the card at once with a placeholder, then the streamed price", async () => {
    let resolve!: (offer: CatalogOffer) => void;
    await act(async () => { card(new Promise(done => { resolve = done; })); });
    expect(screen.getByRole("heading", { name: "Desk tray" })).toBeTruthy();
    expect(screen.getByRole("status", { name: messages.Store.loading })).toBeTruthy();
    await act(async () => resolve(priced));
    expect(await screen.findByText(/PLA/)).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("uses the listing price without another lookup", () => {
    card(undefined, { ...model, offer: priced });
    expect(screen.getByText(/PLA/)).toBeTruthy();
    expect(mocks.offer).not.toHaveBeenCalled();
  });
  it("looks up a missing price only when the card comes near the viewport", async () => {
    mocks.offer.mockResolvedValue(priced);
    card();
    expect(mocks.offer).not.toHaveBeenCalled();
    act(() => scrollNear());
    expect(await screen.findByText(/PLA/)).toBeTruthy();
    expect(mocks.offer).toHaveBeenCalledWith("12", expect.anything());
  });
  it("looks up the price again when the streamed one timed out", async () => {
    mocks.offer.mockResolvedValue(priced);
    await act(async () => { card(Promise.resolve({ approved: true, configured: true })); });
    act(() => scrollNear());
    expect(await screen.findByText(/PLA/)).toBeTruthy();
  });
  it("says so when the price cannot be loaded", async () => {
    mocks.offer.mockRejectedValue(new Error("Offline"));
    card();
    act(() => scrollNear());
    expect(await screen.findByText(messages.Store.priceUnavailable)).toBeTruthy();
    expect(mocks.offer).toHaveBeenCalledTimes(3);
  });
});
