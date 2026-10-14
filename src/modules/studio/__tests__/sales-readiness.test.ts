import { describe, expect, it } from "vitest";
import { salesReadiness } from "@/modules/studio/data/sales-readiness";
import { commerceSettings } from "@/core/commerce/__tests__/sales-fixture";
const settings = { business: { name: "Lit3D", address: "Patan", email: "hello@lit3d.com" }, pricing: { materialPerGram: 2, machinePerHour: 50, setup: 10, minimum: 100, markupPercent: 10, leadDays: 3 }, approvedModelIds: ["12"], commerce: { ...commerceSettings, enabled: false, offers: [] } };
describe("Sales readiness", () => {
  it("allows enabled sales with complete profile pricing and no curated product", () => {
    expect(salesReadiness(settings).ready).toBe(true);
  });
  it("does not require sales to already be enabled", () => {
    expect(salesReadiness({ ...settings, commerce: { ...settings.commerce, enabled: true } }).ready).toBe(true);
  });
  it("identifies a placeholder email as a business blocker", () => {
    const readiness = salesReadiness({ ...settings, business: { ...settings.business, email: "contact@lit3d.example" } });
    expect(readiness.ready).toBe(false);
    expect(readiness.checks.find(c => c.section === "business")?.ready).toBe(false);
  });
  it("blocks zero rates when there are no fixed-price products", () => {
    expect(salesReadiness({ ...settings, pricing: { ...settings.pricing, materialPerGram: 0, machinePerHour: 0, setup: 0, minimum: 0 } }).ready).toBe(false);
  });
});
