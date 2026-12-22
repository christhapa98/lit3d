import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { CatalogCard } from "@/modules/catalog/components/catalog-card";
import type { CatalogOffer, ModelSummary } from "@/core/commerce/types";
vi.mock("@/core/i18n/routing", () => ({ Link: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));
vi.mock("next/image", () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
afterEach(cleanup);

const model: ModelSummary = { id: "12", title: "Desk tray", slug: "tray", image: null, creator: "Maker", downloads: 0, likes: 0, offer: { approved: true, configured: true } };
const priced: CatalogOffer = { approved: true, configured: true, estimate: { unitMinor: 32500, materials: ["PLA"], printHours: 1, leadDays: 3 } };
const card = (offer?: Promise<CatalogOffer>) => render(<NextIntlClientProvider locale="en" messages={messages}><CatalogCard model={model} priority={false} offer={offer} /></NextIntlClientProvider>);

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
  it("uses the listing offer when no price is streamed", () => {
    card();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("heading", { name: "Desk tray" })).toBeTruthy();
  });
});
