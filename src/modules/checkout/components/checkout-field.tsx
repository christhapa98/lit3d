"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/modules/checkout/components/field-error";
export function CheckoutField({ id, label, error, ...props }: React.ComponentProps<typeof Input> & { id: string; label: string; error?: string }) {
  const errorId = `${id}-error`;
  return <div>
    <Label htmlFor={id}>{label}</Label>
    <Input id={id} {...props} className="mt-2 h-11" aria-invalid={!!error} aria-describedby={error ? errorId : undefined} />
    <FieldError id={errorId} message={error} />
  </div>;
}
