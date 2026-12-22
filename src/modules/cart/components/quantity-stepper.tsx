"use client";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_QUANTITY, useQuantityInput } from "@/modules/cart/hooks/use-quantity-input";
export function QuantityStepper({ itemKey, name, value }: { itemKey: string; name: string; value: number }) {
    const t = useTranslations("Store"), flow = useTranslations("CustomerFlow"), input = useQuantityInput(itemKey, value);
    return <div className="flex items-center rounded-lg border border-input">
        <Button variant="ghost" size="icon" className="size-11" disabled={value <= 1} onClick={() => input.step(-1)} aria-label={flow("decreaseQuantity", { name })}><Minus /></Button>
        <Input aria-label={t("quantityFor", { name })} type="number" inputMode="numeric" min={1} max={MAX_QUANTITY} value={input.text} onChange={e => input.change(e.target.value)} onBlur={input.commit} className="h-11 w-12 rounded-none border-0 px-0 text-center tabular-nums [appearance:textfield] dark:bg-transparent [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"/>
        <Button variant="ghost" size="icon" className="size-11" disabled={value >= MAX_QUANTITY} onClick={() => input.step(1)} aria-label={flow("increaseQuantity", { name })}><Plus /></Button>
    </div>;
}
