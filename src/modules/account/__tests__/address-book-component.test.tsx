import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { AddressBook } from "@/modules/account/components/address-book";
const address = { id: "home", label: "Home", name: "Customer", phone: "9800000000", street: "12 Main Street", city: "Patan", district: "Lalitpur", country: "NP" as const, isDefault: true };
beforeEach(cleanup);
describe("Address management", () => {
  it("shows an empty state and opens the address editor", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><AddressBook addresses={[]} busy={false} save={vi.fn()} remove={vi.fn()} setDefault={vi.fn()} /></NextIntlClientProvider>);
    expect(screen.getByText("No saved addresses yet")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add address" }));
    expect(screen.getByLabelText("Street address")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByLabelText("Street address")).toBeNull();
  });
  it("requires confirmation to delete and offers setting a default", async () => {
    const remove = vi.fn().mockResolvedValue(true), setDefault = vi.fn();
    render(<NextIntlClientProvider locale="en" messages={messages}><AddressBook addresses={[{ ...address, isDefault: false }]} busy={false} save={vi.fn()} remove={remove} setDefault={setDefault} /></NextIntlClientProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Make default" }));
    expect(setDefault).toHaveBeenCalledWith("home");
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[1]);
    await waitFor(() => expect(remove).toHaveBeenCalledWith("home"));
  });
});
