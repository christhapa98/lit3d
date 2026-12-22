import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { PrintOptions } from "@/modules/model/components/print-options";
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
afterEach(cleanup);
const model = { id: "12", title: "Model", slug: "model", image: null, creator: "Maker", downloads: 0, likes: 0, description: "", images: [], tags: [], license: "", sourceUrl: "https://makerworld.com/en/models/12", profiles: [{ id: "31", title: "PLA", seconds: 3600, grams: 100, materials: ["PLA"], printers: [], plates: 1 }] };
const pricing = { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 };

describe("Purchase availability", () => {
  it("explains missing pricing and offers a save-to-cart action", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><PrintOptions model={model} approved /></NextIntlClientProvider>);
    expect(screen.getByRole("status").textContent).toBe(messages.Store.pricingHelp);
    expect(screen.getByRole("button", { name: "Add to cart" })).toHaveProperty("disabled", false);
  });
  it("explains a missing print profile without blaming store pricing", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><PrintOptions model={{ ...model, profiles: [] }} pricing={pricing} approved /></NextIntlClientProvider>);
    expect(screen.getByRole("status").textContent).toBe(messages.Store.noProfileHelp);
    expect(screen.getByText(messages.Store.priceUnavailable)).toBeTruthy();
    expect(screen.queryByText(messages.Store.pricePending)).toBeNull();
    expect(screen.queryByText(messages.Store.profileOrderNote)).toBeNull();
    expect(screen.getByRole("button", { name: "Add to cart" })).toHaveProperty("disabled", true);
  });
  it("explains invalid print data and disables the order action", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><PrintOptions model={{ ...model, profiles: [{ ...model.profiles[0], seconds: 0 }] }} pricing={pricing} approved /></NextIntlClientProvider>);
    expect(screen.getByRole("status").textContent).toBe(messages.Store.invalidProfileHelp);
    expect(screen.getByRole("button", { name: "Add to cart" })).toHaveProperty("disabled", true);
  });
  it("tells customers when the studio made the profile", () => {
    const view = (studio: boolean) => <NextIntlClientProvider locale="en" messages={messages}><PrintOptions model={{ ...model, profiles: [{ ...model.profiles[0], studio }] }} pricing={pricing} approved /></NextIntlClientProvider>;
    const { rerender } = render(view(true));
    expect(screen.getByText(messages.Store.studioProfile)).toBeTruthy();
    rerender(view(false));
    expect(screen.queryByText(messages.Store.studioProfile)).toBeNull();
  });
  it("explains pending approval and disables purchasing", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><PrintOptions model={model} pricing={pricing} approved={false} /></NextIntlClientProvider>);
    expect(screen.getByRole("button", { name: "Awaiting print approval" })).toHaveProperty("disabled", true);
    expect(screen.getByText(messages.Store.rightsPending)).toBeTruthy();
  });
  it("allows purchasing approved models with a valid estimate", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><PrintOptions model={model} pricing={pricing} approved leadDays={3} /></NextIntlClientProvider>);
    expect(screen.getByRole("button", { name: "Add to cart" })).toHaveProperty("disabled", false);
  });
});
