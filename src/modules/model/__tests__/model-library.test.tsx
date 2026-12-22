import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import type { ModelDetail } from "@/core/commerce/types";
import messages from "../../../../messages/en.json";
import { ModelHeader } from "@/modules/model/components/model-header";
import { ModelWorkspace } from "@/modules/model/components/model-workspace";
import { ModelDetails } from "@/modules/model/components/model-details";
import { ModelFiles } from "@/modules/model/components/model-files";
import { BuildChecklist } from "@/modules/model/components/build-checklist";
import { RichDescription } from "@/modules/model/components/rich-description";
import { parseDescription } from "@/core/commerce/description-content";
import { browseProfiles } from "@/modules/model/data/profile-browser";
import { checklistCsv } from "@/modules/model/data/build-checklist";
import { useBuildChecklistStore } from "@/modules/model/store/build-checklist-store";
import { useCartStore } from "@/core/commerce/cart-store";
vi.mock("@/components/catalog-image", () => ({ CatalogImage: ({ alt }: { alt: string }) => <span aria-label={alt} /> }));
vi.mock("@/core/i18n/routing", () => ({ Link: ({ children, href, ...props }: { children: ReactNode; href: string }) => <a href={href} {...props}>{children}</a> }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
afterEach(() => { cleanup(); useCartStore.getState().clear(); useBuildChecklistStore.setState({ owned: {} }); });
const wrap = (ui: ReactNode) => <NextIntlClientProvider locale="en" messages={messages}>{ui}</NextIntlClientProvider>;
const model: ModelDetail = { id: "12", title: "Model", slug: "model", creator: "Maker", image: null, images: [], downloads: 0, likes: 0, description: "", tags: [], license: "", sourceUrl: "https://makerworld.com/en/models/12", defaultProfileId: "32", profiles: [
  { id: "31", title: "Slow color print", seconds: 7200, grams: 100, materials: ["PLA"], printers: ["P1S"], plates: 2, rating: 4.9, ratingCount: 20 },
  { id: "32", title: "Fast simple print", seconds: 3600, grams: 40, materials: ["PLA"], printers: ["A1"], plates: 1, rating: 4.7, ratingCount: 10 },
] };
const pricing = { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 };
describe("Model file browsing", () => {
  it("synchronizes the nearby profile selector, row selection, quantity and cart", async () => {
    render(wrap(<ModelWorkspace model={model} pricing={pricing} approved />));
    fireEvent.click(screen.getByRole("combobox", { name: "Print profile" }));
    const option = await screen.findByRole("option", { name: "Slow color print" });
    fireEvent.pointerDown(option);
    fireEvent.click(option);
    expect(screen.getByRole("button", { name: /Slow color print/ }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Quantity" }), { target: { value: "3" } });
    expect(screen.getByText(/1,162.50/)).toBeTruthy();
    expect(screen.getByText("6 h")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(useCartStore.getState().items[0]).toMatchObject({ profileId: "31", quantity: 3 });
  });
  it("starts with the source default and uses the selected file for the print order", () => {
    render(wrap(<ModelWorkspace model={model} pricing={pricing} approved />));
    expect(screen.getByRole("button", { name: /Fast simple print/ }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /Slow color print/ }));
    expect(screen.queryByRole("link", { name: /MakerWorld/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(useCartStore.getState().items[0]).toMatchObject({ profileId: "31", profileTitle: "Slow color print" });
  });
  it("filters by printer and search while explaining an empty result", async () => {
    render(wrap(<ModelWorkspace model={model} approved={false} />));
    fireEvent.click(screen.getByRole("combobox", { name: "Printer" }));
    const option = await screen.findByRole("option", { name: /^A1$/ });
    fireEvent.pointerDown(option);
    fireEvent.click(option);
    expect(screen.queryByRole("button", { name: /Slow color print/ })).toBeNull();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "missing" } });
    expect(screen.getByText(messages.Store.noMatchingFiles)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Awaiting print approval" })).toHaveProperty("disabled", true);
  });
  it("sorts known estimates and ratings without treating zero time as fastest", () => {
    const profiles = [...model.profiles, { ...model.profiles[0], id: "unknown", seconds: 0 }];
    expect(browseProfiles(profiles, "", "", "time").map(p => p.id)).toEqual(["32", "31", "unknown"]);
    expect(browseProfiles(model.profiles, "", "", "rating")[0].id).toBe("31");
  });
  it("does not initially render every profile and lets the user expand the list", () => {
    const profiles = Array.from({ length: 6 }, (_, i) => ({ ...model.profiles[0], id: String(i), title: `Profile ${i}` }));
    render(wrap(<ModelWorkspace model={{ ...model, profiles }} approved={false} />));
    expect(screen.queryByRole("button", { name: /Profile 5/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show all 6 files" }));
    expect(screen.getByRole("button", { name: /Profile 5/ })).toBeTruthy();
  });
});
describe("Model details and guides", () => {
  it("shows the title without attribution, source links, or popularity counts", () => {
    render(wrap(<ModelHeader model={{ ...model, downloads: 100, likes: 20 }} />));
    expect(screen.getByRole("heading", { name: "Model" })).toBeTruthy();
    expect(screen.queryByText(/By Maker|downloads|likes/i)).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });
  it("supports keyboard tabs with associated panels", () => {
    render(wrap(<ModelDetails description={<p>Description content</p>} files={<p>File content</p>} fileCount={1} />));
    const description = screen.getByRole("tab", { name: "Description" });
    fireEvent.keyDown(description, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Files & guides (1)" }).getAttribute("aria-selected")).toBe("true");
    expect(within(screen.getByRole("tabpanel")).getByText("File content")).toBeTruthy();
    expect(screen.queryByRole("tab", { name: "Model license" })).toBeNull();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Files & guides (1)" }), { key: "ArrowRight" });
    expect(description.getAttribute("aria-selected")).toBe("true");
  });
  it("offers available downloads without external links for withheld files", () => {
    render(wrap(<ModelFiles modelId={model.id} files={[{ id: "g", name: "Assembly.pdf", format: "PDF", kind: "guide", url: "https://makerworld.bblmw.com/guide.pdf" }, { id: "s", name: "Part.step", format: "STEP", kind: "model", url: null }]} />));
    expect(screen.getByRole("link", { name: "Download Assembly.pdf" }).getAttribute("href")).toBe("/api/catalog/download?model=12&file=g");
    expect(screen.queryByRole("link", { name: /Part.step/ })).toBeNull();
    expect(screen.getByText("Part.step")).toBeTruthy();
  });
  it("renders rich content without executing source HTML", () => {
    render(<RichDescription content={parseDescription('<h2>Assembly</h2><p><strong>Print first</strong></p><a href="javascript:alert(1)">Bad link</a>')} fallback="" />);
    expect(screen.getByRole("heading", { name: "Assembly" })).toBeTruthy();
    expect(screen.getByText("Print first").tagName).toBe("STRONG");
    expect(screen.queryByRole("link", { name: "Bad link" })).toBeNull();
  });
});
describe("Parts checklist", () => {
  const parts = [
    { id: "glue", name: "Glue", variant: "Glue", quantity: 1, kind: "material" as const, url: null },
    { id: "spring", name: "Spring", variant: "ZH171", quantity: 4, kind: "hardware" as const, url: "https://store.bambulab.com/products/spring" },
  ];
  const exportHref = () => decodeURIComponent(screen.getByRole("link", { name: "Export shopping list" }).getAttribute("href")!);
  it("groups parts by kind and hides empty groups", () => {
    render(wrap(<BuildChecklist modelId="12" parts={parts} title="Ball" />));
    expect(screen.getAllByRole("heading", { level: 3 }).map(heading => heading.textContent)).toEqual(["Hardware", "Materials"]);
    expect(screen.getByText("×4")).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /^Supplier for/ })).toHaveLength(1);
  });
  it("exports only parts still needed and disables export when everything is ready", () => {
    render(wrap(<BuildChecklist modelId="12" parts={parts} title="Ball" />));
    expect(screen.getByText("0 of 2 ready")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: /Spring/ }));
    expect(screen.getByText("1 of 2 ready")).toBeTruthy();
    expect(exportHref()).toContain('"Glue"');
    expect(exportHref()).not.toContain('"Spring"');
    fireEvent.click(screen.getByRole("checkbox", { name: /Glue/ }));
    expect(screen.queryByRole("link", { name: "Export shopping list" })).toBeNull();
    expect(screen.getByRole("button", { name: "Export shopping list" }).hasAttribute("disabled")).toBe(true);
  });
  it("keeps ticks per model after remounting and allows unticking", () => {
    const first = render(wrap(<BuildChecklist modelId="12" parts={parts} title="Ball" />));
    fireEvent.click(screen.getByRole("checkbox", { name: /Spring/ }));
    first.unmount();
    const other = render(wrap(<BuildChecklist modelId="13" parts={parts} title="Cube" />));
    expect(screen.getByText("0 of 2 ready")).toBeTruthy();
    other.unmount();
    render(wrap(<BuildChecklist modelId="12" parts={parts} title="Ball" />));
    expect(screen.getByText("1 of 2 ready")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: /Spring/ }));
    expect(useBuildChecklistStore.getState().owned).toEqual({});
  });
  it("omits the section when the source has no parts", () => {
    const { container } = render(wrap(<BuildChecklist modelId="12" parts={[]} title="Ball" />));
    expect(container.childElementCount).toBe(0);
  });
  it("escapes spreadsheet formulas, commas and quotes in exported creator data", () => {
    expect(checklistCsv("=SUM(1)", [{ ...parts[0], name: 'A, "spring"' }], ["Model"])).toContain('"\'=SUM(1)","A, ""spring"""');
  });
});
