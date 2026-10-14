import { describe, it, expect } from "vitest";
import { mapDetail, mapListings, parsePage, safeImage, plainText } from "@/core/commerce/makerworld-mapper";
const design = { id: 12, title: "Organizer", coverUrl: "https://makerworld.bblmw.com/model.png", designCreator: { name: "Creator" }, summary: "<p>Useful tray</p><script>alert(1)</script>", license: "Standard Digital File License", instances: [{ id: 31, title: "PLA profile", prediction: 3600, weight: 100, extention: { modelInfo: { compatibility: { devProductName: "A1" }, plates: [{ filaments: [{ type: "PLA" }] }] } } }] };
describe("MakerWorld product mapping", () => {
    it("reads homepage and search without saving a product catalog", () => { expect(mapListings({ v2Props: { foryouData: { hits: [{ design }] } } }).models[0].id).toBe("12"); expect(mapListings({ designs: [design], total: 999 }).total).toBe(999); });
    it("preserves selected profile duration and weight", () => { const m = mapDetail(design); expect(m.profiles[0]).toMatchObject({ id: "31", seconds: 3600, grams: 100, materials: ["PLA"], printers: ["A1"], plates: 1 }); expect(m.description).toBe("Useful tray"); expect(m.license).toBe(design.license); });
    it("does not treat absent source fields as confirmed estimates", () => { expect(mapDetail({ ...design, instances: [{ id: 31, title: "Unknown" }] }).profiles[0].seconds).toBe(0); });
    it("rejects unexpected image hosts and injected markup", () => { expect(safeImage("https://evil.example/a.png")).toBeNull(); expect(safeImage("javascript:alert(1)")).toBeNull(); expect(plainText("<style>bad</style><p>&lt;hello&gt;</p>")).toBe("<hello>"); });
    it("extracts page props and rejects challenge pages", () => { expect(parsePage(`<script type="application/json" id="__NEXT_DATA__">${JSON.stringify({ props: { pageProps: { designs: [] } } })}</script>`)).toEqual({ designs: [] }); expect(() => parsePage("<html>Access denied</html>")).toThrow("SOURCE_FORMAT"); });
    it("supports genuine empty search results and rejects a changed source shape", () => { expect(mapListings({ designs: [], total: 0 }).models).toEqual([]); expect(() => mapListings({ designs: [{ unexpected: true }] })).toThrow(); });
});
