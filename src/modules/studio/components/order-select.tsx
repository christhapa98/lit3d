import { Label } from "@/components/ui/label";
export function OrderSelect({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return <div className="min-w-0 flex-1"><Label htmlFor={id}>{label}</Label><select id={id} value={value} onChange={event => onChange(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>;
}
