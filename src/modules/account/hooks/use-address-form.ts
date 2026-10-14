"use client";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { savedAddressSchema, type SavedAddress } from "@/core/account/address-book";
export function useAddressForm(address: SavedAddress | undefined, save: (address: SavedAddress) => Promise<boolean>, close: () => void) {
  const form = useForm<SavedAddress>({ resolver: zodResolver(savedAddressSchema), mode: "onChange", defaultValues: address || { id: crypto.randomUUID(), label: "", name: "", phone: "", street: "", city: "", district: "", landmark: "", country: "NP", isDefault: false } });
  const isDefault = useWatch({ control: form.control, name: "isDefault" });
  const submit = form.handleSubmit(async values => { if (await save(values)) close(); });
  return { form, isDefault, submit };
}
