import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
const mocks = vi.hoisted(() => ({ user: { fullName: "Customer Name", firstName: "Customer", lastName: "Name", primaryEmailAddress: { emailAddress: "customer@example.com" }, primaryPhoneNumber: null as null | { phoneNumber: string } }, isLoaded: true }));
vi.mock("@clerk/nextjs", () => ({ useUser: () => mocks }));
import { useProfileDetails } from "@/modules/checkout/hooks/use-profile-details";
function useFixture() {
  const form = useForm<z.infer<typeof customerSchema>>({ defaultValues: { name: "Manual name", email: "manual@example.com", phone: "9800000000", deliveryAddress: { street: "My street", city: "Patan" } } });
  return { form, profile: useProfileDetails(form) };
}
beforeEach(() => { mocks.isLoaded = true; mocks.user.primaryPhoneNumber = null; });
describe("Profile checkout details", () => {
  it("fills only when checked, preserves missing phone and delivery address, and allows edits", () => {
    const { result } = renderHook(useFixture);
    expect(result.current.form.getValues("name")).toBe("Manual name");
    act(() => result.current.profile.toggle(true));
    expect(result.current.form.getValues()).toMatchObject({ name: "Customer Name", email: "customer@example.com", phone: "9800000000", deliveryAddress: { city: "Patan" } });
    act(() => result.current.form.setValue("name", "Edited name"));
    act(() => result.current.profile.toggle(false));
    expect(result.current.form.getValues("name")).toBe("Edited name");
    expect(result.current.profile.checked).toBe(false);
  });
  it("uses a profile phone when available", () => {
    mocks.user.primaryPhoneNumber = { phoneNumber: "+9779801111111" };
    const { result } = renderHook(useFixture);
    act(() => result.current.profile.toggle(true));
    expect(result.current.form.getValues("phone")).toBe("+9779801111111");
  });
  it("disables the option until the account is loaded", () => {
    mocks.isLoaded = false;
    const { result } = renderHook(useFixture);
    expect(result.current.profile.available).toBe(false);
  });
});
