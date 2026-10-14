import { describe, expect, it } from "vitest";
import { mapBuildParts, mapModelFiles, safeAssetUrl, assetHosts } from "@/core/commerce/model-assets";
import { parseDescription } from "@/core/commerce/description-content";
import { mapDetail } from "@/core/commerce/makerworld-mapper";

describe("Model files and build parts", () => {
  it("preserves raw formats, nested folders, sizes and public guides without inventing downloads", () => {
    const files = mapModelFiles({ model_files: [{ isDir: true, dirName: "CAD", children: [{ unikey: "step", modelName: "assembly.step", modelType: "step", modelSize: 1234, modelUrl: "" }] }], design_guide: [{ name: "Guide.pdf", url: "https://makerworld.bblmw.com/guide.pdf" }] });
    expect(files).toEqual([{ id: "model:step", name: "CAD/assembly.step", format: "STEP", kind: "model", bytes: 1234, url: null }, { id: "guide:Guide.pdf", name: "Guide.pdf", format: "PDF", kind: "guide", bytes: undefined, url: "https://makerworld.bblmw.com/guide.pdf" }]);
  });
  it("rejects arbitrary URLs and deduplicates supplied files", () => {
    expect(safeAssetUrl("https://makerworld.bblmw.com@evil.example/file", assetHosts)).toBeNull();
    expect(safeAssetUrl("https://user:password@makerworld.bblmw.com/file", assetHosts)).toBeNull();
    expect(safeAssetUrl("https://makerworld.bblmw.com:8443/file", assetHosts)).toBeNull();
    expect(mapModelFiles({ design_other: [{ name: "x.pdf", url: "javascript:alert(1)" }, { name: "x.pdf" }] })).toHaveLength(1);
    expect(mapModelFiles({ model_files: [null, 1, {}] })).toEqual([]);
  });
  it("maps real hardware and filament quantities and validates supplier links", () => {
    expect(mapBuildParts({ boms: [{ sku: "kit", parentTitle: "Spring kit", title: "ZH171", quantity: 2, url: "https://store.bambulab.com/products/kit" }], boms_of_filaments: [{ sku: "pla", title: "PLA", quantity: -1, url: "https://evil.example" }] })).toEqual([
      { id: "hardware:kit", name: "Spring kit", variant: "ZH171", quantity: 2, kind: "hardware", url: "https://store.bambulab.com/products/kit" },
      { id: "filament:pla", name: "PLA", variant: "PLA", quantity: 1, kind: "filament", url: null },
    ]);
  });
  it("keeps profile ratings, actual designer attribution and print settings", () => {
    const model = mapDetail({ id: 1, title: "Ball", designCreator: { uid: 123, name: "Maker" }, defaultInstanceId: 9, instances: [{ id: 9, title: "Color", cover: "https://makerworld.bblmw.com/color.jpg", instanceCreator: { uid: 123, name: "Maker" }, ratingScoreTotal: 47, ratingCount: 10, needAms: true, extention: { modelInfo: { projectSettings: { layerHeight: "0.2", wallLoops: "2", sparseInfillDensity: "15%" } } } }] });
    expect(model.defaultProfileId).toBe("9");
    expect(model.profiles[0]).toMatchObject({ rating: 4.7, ratingCount: 10, designer: true, needsAms: true, image: "https://makerworld.bblmw.com/color.jpg", layerHeight: "0.2", wallLoops: "2", infill: "15%" });
  });
});
describe("Rich description parsing", () => {
  it("preserves formatted content, entities, lists and approved images", () => {
    expect(parseDescription('<h2>Build &amp; print</h2><p><strong>First</strong> step</p><ul><li>Part &#49;</li></ul><img src="https://makerworld.bblmw.com/step.jpg" alt="Step 1">')).toMatchObject([
      { tag: "h2", children: [{ text: "Build & print" }] }, { tag: "p", children: [{ tag: "strong" }, { text: " step" }] }, { tag: "ul", children: [{ tag: "li", children: [{ text: "Part 1" }] }] }, { tag: "img", src: "https://makerworld.bblmw.com/step.jpg", alt: "Step 1" },
    ]);
  });
  it("never forwards executable markup, event handlers, styles or unsafe links", () => {
    const nodes = parseDescription('<script>alert(1)</script><iframe>bad</iframe><p onclick="run()" style="color:red">Safe</p><a href="jav&#97;script:run()">link</a><img src="https://evil.example/tracker"><a href="https://example.com/guide" onmouseover="bad()">Guide</a>');
    expect(nodes).toHaveLength(3);
    expect(nodes[0]).toEqual({ tag: "p", children: [{ tag: "text", text: "Safe" }] });
    expect(nodes[1].href).toBeUndefined();
    expect(nodes[2].href).toBe("https://example.com/guide");
  });
  it("handles empty and malformed upstream descriptions with bounded nesting", () => {
    expect(parseDescription(null)).toEqual([]);
    expect(parseDescription('<p>Visible</p><script>unclosed')).toHaveLength(1);
    expect(() => JSON.stringify(parseDescription('<strong>'.repeat(1000) + 'end'))).not.toThrow();
  });
});
