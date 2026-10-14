import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { StudioNavigation } from "@/modules/studio/components/studio-navigation";
describe("Studio navigation", () => {
  it("marks the current section and opens store setup", () => {
    const onSection = vi.fn();
    render(<NextIntlClientProvider locale="en" messages={messages}><StudioNavigation section="orders" onSection={onSection} /></NextIntlClientProvider>);
    expect(screen.getByRole("button", { name: "Orders" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Store setup" }));
    expect(onSection).toHaveBeenCalledWith("setup");
  });
});
