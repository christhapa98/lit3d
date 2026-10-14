import { describe, expect, it, vi } from "vitest";
import { afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { SettingsForm } from "@/modules/studio/components/settings-form";
afterEach(cleanup);
describe("Admin setup sections", () => {
  it("locks enabling sales while setup is incomplete", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><SettingsForm settings={null} onSave={vi.fn()} pending={false} /></NextIntlClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Sales controls" }));
    const checkbox = screen.getByRole("checkbox", { name: messages.Commerce.enableSales });
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(checkbox);
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    expect(screen.getByText(messages.Admin.completeBeforeEnable)).toBeTruthy();
    fireEvent.click(checkbox);
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
  });
  it("switches setup panels without losing unsaved business details", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><SettingsForm settings={null} onSave={vi.fn()} pending={false} /></NextIntlClientProvider>);
    const name = screen.getByLabelText(messages.Store.business_name) as HTMLInputElement;
    fireEvent.change(name, { target: { value: "Lit3D Studio" } });
    fireEvent.click(screen.getByRole("button", { name: "Products & approval" }));
    expect(screen.getByRole("button", { name: messages.Commerce.addOffer })).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: messages.Store.business_name })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Business details" }));
    expect((screen.getByLabelText(messages.Store.business_name) as HTMLInputElement).value).toBe("Lit3D Studio");
  });
});
