"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
const schema = z.object({ firstName: z.string().trim().min(1).max(100), lastName: z.string().trim().max(100) });
export function useProfileForm(firstName: string, lastName: string, save: (first: string, last: string) => Promise<boolean>) {
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), mode: "onChange", defaultValues: { firstName, lastName } });
  const submit = form.handleSubmit(async values => { if (await save(values.firstName, values.lastName)) form.reset(values); });
  return { form, submit };
}
