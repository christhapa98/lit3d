"use client";
import { useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { readAddresses, removeAddress, upsertAddress, type SavedAddress } from "@/core/account/address-book";
export function useAccount() {
  const { user, isLoaded } = useUser(), clerk = useClerk();
  const [busy, setBusy] = useState(false), [status, setStatus] = useState<"saved" | "error" | null>(null);
  const addresses = readAddresses(user?.unsafeMetadata.deliveryAddresses);
  async function run(action: () => Promise<unknown>) {
    if (busy || !user) return false;
    setBusy(true); setStatus(null);
    try { await action(); setStatus("saved"); return true; }
    catch { setStatus("error"); return false; }
    finally { setBusy(false); }
  }
  function persist(next: SavedAddress[]) { return run(() => user!.update({ unsafeMetadata: { ...user!.unsafeMetadata, deliveryAddresses: next } })); }
  return { user, isLoaded, addresses, busy, status,
    saveProfile: (firstName: string, lastName: string) => run(() => user!.update({ firstName, lastName })),
    saveAddress: (address: SavedAddress) => persist(upsertAddress(addresses, address)),
    deleteAddress: (id: string) => persist(removeAddress(addresses, id)),
    setDefault: (id: string) => persist(addresses.map(address => ({ ...address, isDefault: address.id === id }))),
    signOut: () => run(() => clerk.signOut()),
  };
}
