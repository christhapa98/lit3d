import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { FieldGuidance } from "@/modules/studio/components/field-guidance";
afterEach(cleanup);
describe("Admin field guidance", () => {
  it("explains price units instead of requiring customers to infer minor units", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><FieldGuidance id="price-help" guide="priceMinor" /></NextIntlClientProvider>);
    expect(screen.getByText(/NPR 500 = 50000/)).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("shows a friendly email correction instead of a schema error", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><FieldGuidance id="email-help" guide="email" error={{ type: "custom", message: "Internal validator message" }} /></NextIntlClientProvider>);
    expect(screen.getByRole("alert").textContent).toBe(messages.AdminHelp.emailError);
    expect(screen.queryByText("Internal validator message")).toBeNull();
  });
});
