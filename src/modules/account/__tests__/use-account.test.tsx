import { act, renderHook, cleanup } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ update: vi.fn(), signOut: vi.fn() }));
vi.mock("@clerk/nextjs", () => ({ useUser: () => ({ isLoaded: true, user: { unsafeMetadata: { unrelated: "keep" }, update: mocks.update } }), useClerk: () => ({ signOut: mocks.signOut }) }));
import { useAccount } from "@/modules/account/hooks/use-account";
beforeEach(() => { cleanup(); vi.resetAllMocks(); });
describe("Account persistence", () => {
  it("saves addresses to the signed-in user and preserves other metadata", async () => {
    const { result } = renderHook(useAccount);
    await act(async () => { await result.current.saveAddress({ id: "home", label: "Home", name: "Customer", phone: "9800000000", street: "12 Main Street", city: "Patan", district: "Lalitpur", country: "NP", isDefault: false }); });
    expect(mocks.update).toHaveBeenCalledWith({ unsafeMetadata: { unrelated: "keep", deliveryAddresses: [expect.objectContaining({ id: "home", isDefault: true })] } });
    expect(result.current.status).toBe("saved");
  });
  it("reports a failed save without indicating success", async () => {
    mocks.update.mockRejectedValue(new Error("unavailable"));
    const { result } = renderHook(useAccount);
    let saved;
    await act(async () => { saved = await result.current.saveProfile("Customer", "Name"); });
    expect(saved).toBe(false); expect(result.current.status).toBe("error"); expect(result.current.busy).toBe(false);
  });
});
