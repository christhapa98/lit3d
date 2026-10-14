import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { SettingsErrors } from "@/modules/studio/components/settings-errors";
describe("Settings validation feedback", () => {
  it("identifies the invalid business email and opens its section", () => {
    const onSection = vi.fn();
    render(<NextIntlClientProvider locale="en" messages={messages}><SettingsErrors errors={{ business: { email: { type: "custom", message: "Placeholder email" } } }} onSection={onSection} /></NextIntlClientProvider>);
    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: messages.Store.business_email }));
    expect(onSection).toHaveBeenCalledWith("business");
  });
});
