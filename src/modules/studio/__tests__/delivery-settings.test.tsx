import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { DeliverySettings } from "@/modules/studio/components/delivery-settings";
import en from "../../../../messages/en.json";
function Settings() {
  const form = useForm<BusinessSettings>({ defaultValues: { commerce: { paymentMethod: "cash_delivery" } } });
  const cities = useWatch({ control: form.control, name: "commerce.deliveryCities" });
  return <NextIntlClientProvider locale="en" messages={en}><DeliverySettings form={form} /><output data-testid="cities">{JSON.stringify(cities)}</output></NextIntlClientProvider>;
}
describe("Admin delivery settings", () => {
  it("allows typing comma-separated cities and an explicit free delivery fee", () => {
    render(<Settings />);
    const input = screen.getByLabelText("Delivery cities");
    fireEvent.change(input, { target: { value: "Patan," } });
    expect((input as HTMLInputElement).value).toBe("Patan,");
    fireEvent.change(input, { target: { value: "Patan, Kathmandu" } });
    expect(screen.getByTestId("cities").textContent).toBe('["Patan","Kathmandu"]');
    fireEvent.change(screen.getByLabelText("Delivery fee (NPR minor units)"), { target: { value: "0" } });
    expect((screen.getByLabelText("Delivery fee (NPR minor units)") as HTMLInputElement).value).toBe("0");
  });
});
