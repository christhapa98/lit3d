import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { customerSchema } from "@/core/commerce/order-schema";
import { DeliveryAddressFields } from "@/modules/checkout/components/delivery-address-fields";
import en from "../../../../messages/en.json";
function AddressForm({ nationwide = false }: { nationwide?: boolean }) {
  const form = useForm<z.infer<typeof customerSchema>>({ resolver: zodResolver(customerSchema), mode: "onChange" });
  const address = useWatch({ control: form.control, name: "deliveryAddress" });
  return <NextIntlClientProvider locale="en" messages={en}><DeliveryAddressFields form={form} cities={["Patan", "Kathmandu"]} nationwide={nationwide} /><output data-testid="address">{JSON.stringify(address)}</output></NextIntlClientProvider>;
}
describe("Delivery address", () => {
  it("collects a street and offers only supported cities", () => {
    render(<AddressForm />);
    fireEvent.change(screen.getByLabelText("Street address"), { target: { value: "12 Main Street" } });
    expect((screen.getByLabelText("Street address") as HTMLInputElement).value).toBe("12 Main Street");
    fireEvent.click(screen.getByRole("combobox", { name: "Delivery city" }));
    expect(screen.getByRole("option", { name: "Patan" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Kathmandu" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "Pokhara" })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "Patan" }));
    expect(screen.getByRole("combobox", { name: "Delivery city" }).textContent).toContain("Patan");
  });
  it("accepts towns throughout Nepal and collects a district and fixed country", () => {
    render(<AddressForm nationwide />);
    expect(screen.getByText("All Nepal")).toBeTruthy();
    expect(screen.queryByRole("combobox")).toBeNull();
    fireEvent.change(screen.getByLabelText("Delivery city"), { target: { value: "Dharan" } });
    fireEvent.change(screen.getByLabelText("District"), { target: { value: "Sunsari" } });
    expect(JSON.parse(screen.getByTestId("address").textContent || "{}")).toMatchObject({ city: "Dharan", district: "Sunsari", country: "NP" });
  });
});
