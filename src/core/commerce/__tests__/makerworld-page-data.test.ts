import { expect, it } from "vitest";
import { nextDataPath, pageBuildId, pageDataProps } from "@/core/commerce/makerworld-page-data";
it("builds homepage and search JSON URLs with query parameters", () => {
  expect(nextDataPath("current-build", "/en")).toBe("/_next/data/current-build/en.json");
  expect(nextDataPath("current-build", "/en/search/models?keyword=desk+organizer&orderBy=score")).toBe("/_next/data/current-build/en/search/models.json?keyword=desk+organizer&orderBy=score");
});
it("maps Next data pageProps and rejects challenge responses", () => {
  expect(pageDataProps({ pageProps: { designs: [], total: 0 } })).toEqual({ designs: [], total: 0 });
  expect(() => pageDataProps("Access denied")).toThrow();
});
it("discovers a new deployment ID from public HTML", () => {
  expect(pageBuildId('<script id="__NEXT_DATA__">{"buildId":"new-build"}</script>')).toBe("new-build");
  expect(() => pageBuildId("Forbidden")).toThrow("SOURCE_FORMAT");
});
it("rejects invalid build IDs and external source paths", () => {
  expect(() => nextDataPath("../invalid", "/en")).toThrow();
  expect(() => nextDataPath("valid", "https://other.example/en")).toThrow("SOURCE_PATH");
});
