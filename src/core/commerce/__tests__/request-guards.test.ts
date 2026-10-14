import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { guardRequest, readCommerceBody } from "@/core/commerce/request-guards";
describe("Commerce request guards", () => {
  it("bounds repeated requests and permits requests after expiry", () => { const request = new Request("https://example.com", { headers: { "x-forwarded-for": "test-address" } }); guardRequest(request, "guard-test", 1, 100); expect(() => guardRequest(request, "guard-test", 1, 101)).toThrow("RATE_LIMITED"); expect(() => guardRequest(request, "guard-test", 1, 60101)).not.toThrow(); });
  it("rejects oversized and malformed request bodies", async () => { await expect(readCommerceBody(new Request("https://example.com", { method: "POST", body: "x".repeat(100) }), 50)).rejects.toThrow("PAYLOAD_TOO_LARGE"); await expect(readCommerceBody(new Request("https://example.com", { method: "POST", body: "invalid" }))).rejects.toThrow("INVALID_ORDER"); });
  it("parses small Unicode JSON correctly", async () => { expect(await readCommerceBody(new Request("https://example.com", { method: "POST", body: JSON.stringify({ name: "日本語" }) }))).toEqual({ name: "日本語" }); });
});
