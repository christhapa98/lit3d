import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { CheckoutInstructions } from "@/modules/checkout/components/checkout-instructions";
afterEach(cleanup);
describe("Checkout fulfillment instructions", () => {
  it("shows actual pickup and payment details without claiming a paid order", () => { render(<NextIntlClientProvider locale="en" messages={messages}><CheckoutInstructions fulfillment={{ city: "Patan", instructions: "Collect by appointment", contact: "9800000000", paymentMethod: "cash_pickup", paymentInstructions: "Pay at collection", cancellationPolicy: "Contact first", returnsPolicy: "Contact first" }} /></NextIntlClientProvider>); expect(screen.getByText("Pickup in Patan")).toBeTruthy(); expect(screen.getByText("Pay at collection")).toBeTruthy(); });
  it("explains missing store setup", () => { render(<NextIntlClientProvider locale="en" messages={messages}><CheckoutInstructions /></NextIntlClientProvider>); expect(screen.getByRole("status").textContent).toBe(messages.Commerce.checkoutNotReady); });
});
