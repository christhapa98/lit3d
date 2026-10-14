"use client";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { settingsSchema, type BusinessSettings } from "@/core/commerce/settings-schema";
export function useSettingsForm(settings: BusinessSettings | null) { const t = useTranslations("Commerce"); return useForm<BusinessSettings>({ resolver: zodResolver(settingsSchema), mode: "onChange", defaultValues: { commerce: { enabled: false, pickupCity: "Patan", supportPhone: t("contactPlaceholder"), pickupInstructions: "", paymentMethod: "cash_delivery", deliveryCoverage: "nepal", deliveryInstructions: t("nationwideInstructions"), paymentInstructions: t("codNote"), cancellationPolicy: "", returnsPolicy: "", privacyPolicy: "", maxOrderHours: 24, offers: [] }, ...(settings || { business: { name: "Lit3D", address: "Patan", email: "contact@lit3d.example", taxId: "" }, pricing: { materialPerGram: 0, machinePerHour: 0, setup: 0, markupPercent: 0, minimum: 0, leadDays: 0 }, approvedModelIds: [] }) } }); }
