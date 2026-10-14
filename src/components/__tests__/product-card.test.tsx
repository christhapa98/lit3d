import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../messages/en.json";
import { ProductCard } from "@/components/product-card";
import type { ModelSummary } from "@/core/commerce/types";
vi.mock("@/core/i18n/routing", () => ({ Link: ({ children, href, ...props }: React.ComponentProps<"a"> & { prefetch?: boolean }) => {
  delete props.prefetch;
  return <a href={href} {...props}>{children}</a>;
} }));
vi.mock("next/image", () => ({ default: ({ src, alt }: { src: string; alt: string }) => <span role="img" aria-label={alt} data-src={src} /> }));
afterEach(cleanup);
const model: ModelSummary = { id: "12", title: "Desk tray", slug: "tray", image: "https://makerworld.bblmw.com/one.png", images: Array.from({ length: 6 }, (_, i) => `https://makerworld.bblmw.com/${i}.png`), creator: "Maker", downloads: 100, likes: 20 };
function card(value = model) {
  return render(<NextIntlClientProvider locale="en" messages={messages}><ProductCard model={value} /></NextIntlClientProvider>);
}

describe("Product cards", () => {
  it("omits the profile-selection prompt when no estimate is available", () => {
    card({ ...model, offer: { approved: true, configured: true } });
    expect(screen.queryByText(messages.Store.configurePrice)).toBeNull();
    expect(screen.getByRole("heading", { name: "Desk tray" })).toBeTruthy();
  });
  it("omits creator attribution and popularity metadata", () => {
    card();
    expect(screen.queryByText(/By Maker/)).toBeNull();
    expect(screen.queryByLabelText(/downloads|likes/i)).toBeNull();
  });
  it("cycles every image without nesting controls inside navigation links", () => {
    card();
    const next = screen.getByRole("button", { name: "Next image" });
    expect(next.closest("a")).toBeNull();
    expect(next.className).toContain("size-11");
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByRole("status").textContent).toBe("6 / 6");
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Desk tray, image 6");
    fireEvent.click(next);
    expect(screen.getByRole("status").textContent).toBe("1 / 6");
  });
  it("does not show gallery controls for a single image or missing images", () => {
    card({ ...model, images: [], image: null });
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(messages.Store.pricePending)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "View ordering options" })).toBeNull();
    expect(screen.getAllByRole("link", { name: "Desk tray" })[0].getAttribute("href")).toBe("/models/12");
  });
  it("shows approval status before customers configure a purchase", () => {
    card({ ...model, offer: { approved: false, configured: true } });
    expect(screen.getByText("Awaiting print approval")).toBeTruthy();
    expect(screen.queryByText(/From/)).toBeNull();
  });
  it("shows a reliable starting estimate, material, duration, and lead time", () => {
    card({ ...model, offer: { approved: true, configured: true, estimate: { unitMinor: 32500, materials: ["PLA"], printHours: 1.25, leadDays: 3 } } });
    expect(screen.getByText(/From.*325.*estimated/)).toBeTruthy();
    expect(screen.getByText("PLA · 1.3 h print time")).toBeTruthy();
    expect(screen.getByText("At least 3 days after confirmation")).toBeTruthy();
  });
});
