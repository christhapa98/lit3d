import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import type { ModelDetail } from "@/core/commerce/types";
import messages from "../../../../messages/en.json";
import { getModel } from "@/core/commerce/makerworld";
import { Model } from "@/modules/model/model";

vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: keyof typeof messages.Store) => messages.Store[key] }));
vi.mock("@/core/commerce/makerworld", () => ({ getModel: vi.fn() }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: vi.fn(async () => null) }));
vi.mock("@/components/catalog-image", () => ({ CatalogImage: ({ alt }: { alt: string }) => <span aria-label={alt} /> }));
vi.mock("@/core/i18n/routing", () => ({ Link: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>, useRouter: () => ({ refresh: vi.fn() }) }));
afterEach(cleanup);

const model: ModelDetail = { id: "12", title: "Lamp", slug: "lamp", creator: "", image: null, images: [], downloads: 0, likes: 0, description: "", tags: [], license: "", sourceUrl: "https://makerworld.com/en/models/12", profiles: [] };
async function page(detail: Partial<ModelDetail>) {
  vi.mocked(getModel).mockResolvedValue({ ...model, ...detail });
  render(<NextIntlClientProvider locale="en" messages={messages}>{await Model({ id: "12" })}</NextIntlClientProvider>);
}

describe("Model page description", () => {
  it("shows the creator's description without listing source files", async () => {
    await page({
      descriptionContent: [{ tag: "p", children: [{ tag: "text", text: "Print the shade first." }] }],
      files: [{ id: "s", name: "Shade.stl", format: "STL", kind: "model", url: null }],
    });
    expect(within(screen.getByRole("region", { name: "Description" })).getByText("Print the shade first.")).toBeTruthy();
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByText("Shade.stl")).toBeNull();
  });
  it("explains a missing description", async () => {
    await page({});
    expect(screen.getByText(messages.Store.noDescription)).toBeTruthy();
  });
});
