import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useSettingsForm } from "@/modules/studio/hooks/use-settings-form";
import { settingsSchema } from "@/core/commerce/settings-schema";
import en from "../../../../messages/en.json";
function wrapper({ children }: { children: React.ReactNode }) { return <NextIntlClientProvider locale="en" messages={en}>{children}</NextIntlClientProvider>; }
describe("Lit3D business draft", () => {
  it("prefills the supplied business identity and nationwide COD without enabling sales", () => {
    const { result } = renderHook(() => useSettingsForm(null), { wrapper });
    const draft = result.current.getValues();
    expect(draft).toMatchObject({ business: { name: "Lit3D", address: "Patan", email: "contact@lit3d.example" }, commerce: { enabled: false, paymentMethod: "cash_delivery", deliveryCoverage: "nepal", supportPhone: en.Commerce.contactPlaceholder } });
    expect(draft.commerce?.deliveryFeeMinor).toBeUndefined();
    expect(settingsSchema.safeParse(draft).success).toBe(true);
    expect(settingsSchema.safeParse({ ...draft, commerce: { ...draft.commerce, enabled: true } }).success).toBe(false);
  });
});
