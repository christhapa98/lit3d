import { beforeEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({ auth: vi.fn(), db: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
import { requireAdmin, updateOrder, adminSnapshot } from "@/core/commerce/admin-service";
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "configured"); vi.stubEnv("CLERK_SECRET_KEY", "configured"); vi.stubEnv("CLERK_ADMIN_USER_IDS", "user_admin"); });
describe("Studio authorization", () => { it("denies a signed-in customer", async () => { mocks.auth.mockResolvedValue({ userId: "user_customer" }); await expect(requireAdmin()).rejects.toThrow("ADMIN_REQUIRED"); expect(mocks.db).not.toHaveBeenCalled(); }); it("permits only configured administrators", async () => { mocks.auth.mockResolvedValue({ userId: "user_admin" }); await expect(requireAdmin()).resolves.toBeUndefined(); }); it("does not reopen completed orders", async () => { mocks.auth.mockResolvedValue({ userId: "user_admin" }); const builder = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status: "completed", payment_status: "paid" }, error: null }) }; mocks.db.mockReturnValue({ from: () => builder }); await expect(updateOrder({ id: "8cf3773e-6532-497b-a3fd-a59e08ee98d2", status: "printing", payment_status: "paid" })).rejects.toThrow("INVALID_ORDER"); }); });

describe("Production safeguards", () => {
  it("requires an assigned printer/operator before starting production", async () => {
    mocks.auth.mockResolvedValue({ userId: "user_admin" });
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status: "queued", payment_status: "unpaid", revision: 1 } }) };
    mocks.db.mockReturnValue({ from: () => query });
    await expect(updateOrder({ id: "8cf3773e-6532-497b-a3fd-a59e08ee98d2", status: "printing", payment_status: "unpaid" })).rejects.toThrow("PRODUCTION_DETAILS_REQUIRED");
  });
  it("requires a real payment reference when recording payment", async () => {
    mocks.auth.mockResolvedValue({ userId: "user_admin" });
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status: "received", payment_status: "unpaid", revision: 1 } }) };
    mocks.db.mockReturnValue({ from: () => query });
    await expect(updateOrder({ id: "8cf3773e-6532-497b-a3fd-a59e08ee98d2", status: "confirmed", payment_status: "paid" })).rejects.toThrow("PAYMENT_REFERENCE_REQUIRED");
  });
});

describe("Concurrent order edits", () => {
  it("rejects a stale administrator revision before saving production data", async () => {
    mocks.auth.mockResolvedValue({ userId: "user_admin" });
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status: "received", payment_status: "unpaid", revision: 2 } }) };
    mocks.db.mockReturnValue({ from: () => query });
    await expect(updateOrder({ id: "8cf3773e-6532-497b-a3fd-a59e08ee98d2", status: "confirmed", payment_status: "unpaid", revision: 1 })).rejects.toThrow("ORDER_CHANGED");
  });
});

describe("Delivery production flow", () => {
  const id = "8cf3773e-6532-497b-a3fd-a59e08ee98d2";
  function setup(status: string, paymentMethod: string) {
    mocks.auth.mockResolvedValue({ userId: "user_admin" });
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), update: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status, payment_status: "unpaid", revision: 1, fulfillment: { paymentMethod } } }), maybeSingle: vi.fn().mockResolvedValue({ data: { id } }) };
    mocks.db.mockReturnValue({ from: () => query });
    return query;
  }
  it("dispatches a cash delivery order while payment is pending", async () => {
    const query = setup("ready", "cash_delivery");
    expect(await updateOrder({ id, status: "dispatched", payment_status: "unpaid", revision: 1 })).toEqual({ saved: true });
    expect(query.update).toHaveBeenCalledWith({ status: "dispatched", payment_status: "unpaid" });
  });
  it("does not dispatch pickup orders or complete delivery before dispatch", async () => {
    setup("ready", "cash_pickup");
    await expect(updateOrder({ id, status: "dispatched", payment_status: "unpaid" })).rejects.toThrow("INVALID_ORDER");
    setup("ready", "cash_delivery");
    await expect(updateOrder({ id, status: "completed", payment_status: "paid" })).rejects.toThrow("INVALID_ORDER");
  });
  it("requires recorded cash collection before completing delivery", async () => {
    setup("dispatched", "cash_delivery");
    await expect(updateOrder({ id, status: "completed", payment_status: "unpaid" })).rejects.toThrow("INVALID_ORDER");
    await expect(updateOrder({ id, status: "completed", payment_status: "paid" })).rejects.toThrow("PAYMENT_REFERENCE_REQUIRED");
    expect(await updateOrder({ id, status: "completed", payment_status: "paid", revision: 1, production: { operator: "Operator", printer: "Printer", note: "Delivered", paymentReference: "Cash receipt 123", readyDate: "" } })).toEqual({ saved: true });
  });
});

describe("All-order administration", () => {
  it("searches and pages through all orders with bound RPC parameters", async () => {
    mocks.auth.mockResolvedValue({ userId: "user_admin" });
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }) };
    const rpc = vi.fn().mockResolvedValue({ data: { orders: [{ id: "older-order" }], total: 77 }, error: null });
    mocks.db.mockReturnValue({ from: () => query, rpc });
    expect(await adminSnapshot({ page: 2, search: "buyer@example.com" })).toMatchObject({ page: 2, total: 77, orders: [{ id: "older-order" }] });
    expect(rpc).toHaveBeenCalledWith("search_studio_orders", { search_term: "buyer@example.com", page_number: 2 });
    await expect(adminSnapshot({ page: -1 })).rejects.toThrow();
  });
  it("records a refund after a completed delivery while retaining completion history", async () => {
    mocks.auth.mockResolvedValue({ userId: "user_admin" });
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), update: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status: "completed", payment_status: "paid", revision: 1, fulfillment: { paymentMethod: "cash_delivery" } } }), maybeSingle: vi.fn().mockResolvedValue({ data: { id: "updated" } }) };
    mocks.db.mockReturnValue({ from: () => query });
    expect(await updateOrder({ id: "8cf3773e-6532-497b-a3fd-a59e08ee98d2", status: "completed", payment_status: "refunded", revision: 1, production: { operator: "Operator", printer: "Printer", note: "Returned", paymentReference: "Refund receipt 123", readyDate: "" } })).toEqual({ saved: true });
  });
});
