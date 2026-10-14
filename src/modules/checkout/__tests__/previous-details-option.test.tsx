import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
import messages from "../../../../messages/en.json";
vi.mock("@/core/hooks/use-previous-customer-details", () => ({ usePreviousCustomerDetails: () => ({ data: [{ name: "Previous Customer", email: "previous@example.com", phone: "9800000000", deliveryAddress: { street: "Main road", city: "Patan", district: "Lalitpur", country: "NP" } }] }) }));
import { PreviousDetailsOption } from "@/modules/checkout/components/previous-details-option";
function Fixture() {
  const form = useForm<z.infer<typeof customerSchema>>({ defaultValues: { name: "", email: "", phone: "" } });
  return <><PreviousDetailsOption form={form} /><input aria-label="Name" {...form.register("name")} /><input aria-label="City" {...form.register("deliveryAddress.city")} /></>;
}
describe("Reuse previous checkout details", () => {
  it("fills contact and delivery details only when requested", () => {
    render(<NextIntlClientProvider locale="en" messages={messages}><Fixture /></NextIntlClientProvider>);
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("");
    fireEvent.click(screen.getByRole("button", { name: messages.CustomerFlow.usePrevious }));
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Previous Customer");
    expect((screen.getByLabelText("City") as HTMLInputElement).value).toBe("Patan");
  });
});
