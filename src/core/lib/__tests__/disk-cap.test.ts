import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { capDirectory, pruneDirectory } from "@/core/lib/disk-cap";

let dir: string;
beforeEach(async () => { dir = await mkdtemp(path.join(tmpdir(), "lit3d-cap-")); });
afterEach(() => rm(dir, { recursive: true, force: true }));
async function put(name: string, bytes: number, age: number) {
  const file = path.join(dir, name), at = new Date(Date.now() - age * 1000);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.alloc(bytes));
  await utimes(file, at, at);
}
const has = (name: string) => existsSync(path.join(dir, name));

it("keeps everything while under the cap", async () => {
  await put("old", 50, 100); await put("new", 50, 1);
  await pruneDirectory(dir, 100);
  expect([has("old"), has("new")]).toEqual([true, true]);
});
it("deletes the oldest entries first, down to 80% of the cap", async () => {
  await put("aa/old.webp", 40, 300); await put("bb/mid.webp", 40, 200); await put("cc/new.webp", 40, 100);
  await pruneDirectory(dir, 100);
  expect([has("aa/old.webp"), has("bb/mid.webp"), has("cc/new.webp")]).toEqual([false, true, true]);
});
it("removes every file of a cached page together and leaves similar IDs alone", async () => {
  await put("12.html", 40, 300); await put("12.meta", 10, 300); await put("12.segments/_tree.segment.rsc", 10, 290);
  await put("123.html", 40, 100); await put("123.meta", 10, 100);
  await pruneDirectory(dir, 100);
  expect([has("12.html"), has("12.meta"), has("12.segments")]).toEqual([false, false, false]);
  expect([has("123.html"), has("123.meta")]).toEqual([true, true]);
});
it("ignores a missing folder", async () => {
  await expect(pruneDirectory(path.join(dir, "missing"), 1)).resolves.toBeUndefined();
});
it("checks a folder at most once a minute", async () => {
  await put("first", 10, 1);
  capDirectory(dir, 1, 1_000_000);
  await vi.waitFor(() => expect(has("first")).toBe(false));
  await put("second", 10, 1);
  capDirectory(dir, 1, 1_030_000);
  await new Promise(resolve => setTimeout(resolve, 50));
  expect(has("second")).toBe(true);
  capDirectory(dir, 1, 1_061_000);
  await vi.waitFor(() => expect(has("second")).toBe(false));
});
