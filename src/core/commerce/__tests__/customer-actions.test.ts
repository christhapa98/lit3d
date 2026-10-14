import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ auth: vi.fn(), db: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
import { requestCancellation } from "@/core/commerce/cancellation-service";
import { submitReview } from "@/core/commerce/review-service";
const id = "8cf3773e-6532-497b-a3fd-a59e08ee98d2";
beforeEach(() => { vi.resetAllMocks(); mocks.auth.mockResolvedValue({ userId: "buyer" }); });
describe("Customer order actions", () => {
  it("scopes cancellation requests to their owner and pre-production statuses", async () => { const query = { update: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), in: vi.fn().mockReturnThis(), is: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: { id } }) }; mocks.db.mockReturnValue({ from: () => query }); expect(await requestCancellation(id, { reason: "Changed my plans" })).toEqual({ requested: true }); expect(query.eq).toHaveBeenCalledWith("user_id", "buyer"); expect(query.in).toHaveBeenCalledWith("status", ["received", "confirmed", "queued"]); expect(query.update).toHaveBeenCalledWith({ cancellation_request: "Changed my plans" }); });
  it("rejects anonymous users and unavailable cancellation requests", async () => { mocks.auth.mockResolvedValue({ userId: null }); await expect(requestCancellation(id, { reason: "Changed my plans" })).rejects.toThrow("UNAUTHORIZED"); expect(mocks.db).not.toHaveBeenCalled(); });
  it("rejects reviews for unpaid or incomplete purchases", async () => { const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status: "received", payment_status: "unpaid", items: [{ sku: "tray-small" }] } }) }; mocks.db.mockReturnValue({ from: () => query }); await expect(submitReview({ orderId: id, sku: "tray-small", displayName: "Buyer", rating: 5, body: "A useful finished print" })).rejects.toThrow("REVIEW_NOT_ELIGIBLE"); expect(query.eq).toHaveBeenCalledWith("user_id", "buyer"); });
  it("publishes one review for an owned paid/completed product", async () => { const insert = vi.fn().mockResolvedValue({ error: null }); const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { status: "completed", payment_status: "paid", items: [{ sku: "tray-small" }] } }), insert }; mocks.db.mockReturnValue({ from: () => query }); await expect(submitReview({ orderId: id, sku: "tray-small", displayName: "Buyer", rating: 5, body: "A useful finished print" })).resolves.toEqual({ saved: true }); expect(insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "buyer", order_id: id, rating: 5 })); });
});
