import { beforeEach, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("axios", () => ({ default: { get: state.get } }));
import { axiosGet } from "@/core/network/http/axios-get";
import { HttpClient } from "@/core/network/http/http-client";
import { HttpError } from "@/core/network/errors";
beforeEach(() => {
  state.get.mockReset();
  state.get.mockResolvedValue({ data: Buffer.from('{"id":123}'), status: 200, statusText: "OK", headers: { "content-type": "application/json", "content-encoding": "gzip" } });
});
it("returns decompressed JSON and forwards cancellation and request headers", async () => {
  const controller = new AbortController();
  const response = await axiosGet("https://makerworld.com/api/design/123", { signal: controller.signal, headers: { Accept: "application/json" } });
  expect(await response.json()).toEqual({ id: 123 });
  expect(response.headers.has("content-encoding")).toBe(false);
  expect(state.get).toHaveBeenCalledWith("https://makerworld.com/api/design/123", expect.objectContaining({ signal: controller.signal, headers: { accept: "application/json" }, httpVersion: 2, maxRedirects: 0 }));
});
it("preserves upstream rejection for the shared client to handle", async () => {
  state.get.mockResolvedValue({ data: Buffer.from("Forbidden"), status: 403, statusText: "Forbidden", headers: {} });
  expect((await axiosGet("https://makerworld.com/en.json", {})).status).toBe(403);
});
it("propagates transport errors", async () => {
  state.get.mockRejectedValue(new Error("Connection failed"));
  await expect(axiosGet("https://makerworld.com/en.json", {})).rejects.toThrow("Connection failed");
});
it("uses shared response parsing and HTTP error handling", async () => {
  const client = new HttpClient();
  expect((await client.get("https://makerworld.com/en.json", { transport: axiosGet })).data).toEqual({ id: 123 });
  state.get.mockResolvedValue({ data: Buffer.from("Forbidden"), status: 403, statusText: "Forbidden", headers: {} });
  await expect(client.get("https://makerworld.com/en.json", { transport: axiosGet })).rejects.toBeInstanceOf(HttpError);
});
it("rejects insecure remote origins and mutations, allows localhost", async () => {
  await expect(axiosGet("http://makerworld.com/", {})).rejects.toThrow("AXIOS_GET_ONLY");
  await expect(axiosGet("https://makerworld.com/", { method: "POST" })).rejects.toThrow("AXIOS_GET_ONLY");
  const localRes = await axiosGet("http://localhost:4000/en.json", {});
  expect(localRes.status).toBe(200);
});
it("allows plain HTTP to the configured upstream proxy only", async () => {
  vi.stubEnv("MAKERWORLD_PROXY_URL", "http://makerworld-proxy:4000");
  try {
    expect((await axiosGet("http://makerworld-proxy:4000/en.json", {})).status).toBe(200);
    await expect(axiosGet("http://makerworld-proxy:5000/", {})).rejects.toThrow("AXIOS_GET_ONLY");
    await expect(axiosGet("http://other-host:4000/", {})).rejects.toThrow("AXIOS_GET_ONLY");
  } finally { vi.unstubAllEnvs(); }
});
