import { describe, expect, it } from "vitest";
import { readAddresses, upsertAddress, removeAddress, type SavedAddress } from "@/core/account/address-book";
const address: SavedAddress = { id: "home", label: "Home", name: "Customer", phone: "9800000000", street: "12 Main Street", city: "Patan", district: "Lalitpur", country: "NP", isDefault: false };
describe("Saved delivery addresses", () => {
  it("makes the first address default and preserves edits", () => {
    const added = upsertAddress([], address);
    expect(added[0].isDefault).toBe(true);
    expect(upsertAddress(added, { ...added[0], street: "34 Main Street" })).toMatchObject([{ street: "34 Main Street", isDefault: true }]);
  });
  it("changes defaults and promotes an address when the default is deleted", () => {
    const addresses = upsertAddress(upsertAddress([], address), { ...address, id: "work", label: "Work", isDefault: true });
    expect(addresses.map(a => a.isDefault)).toEqual([false, true]);
    expect(removeAddress(addresses, "work")).toMatchObject([{ id: "home", isDefault: true }]);
    expect(removeAddress([address], "home")).toEqual([]);
  });
  it("handles malformed metadata and rejects invalid submissions", () => {
    expect(readAddresses(null)).toEqual([]);
    expect(readAddresses([{ id: "bad" }, address, address])).toHaveLength(1);
    expect(() => upsertAddress([], { ...address, phone: "bad" })).toThrow();
  });
});
