import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createTranslator } from "next-intl";
import en from "../../../../messages/en.json";

vi.mock("next-intl/server", () => ({
  getTranslations: async (namespace: "Store") => createTranslator({ locale: "en", messages: en, namespace }),
}));
vi.mock("@/core/i18n/routing", () => ({
  Link: ({ children, href, ...props }: React.ComponentProps<"a">) => <a href={href} {...props}>{children}</a>,
}));

import { POPULAR_TAGS, TAG_GROUPS, TAGS, isTagActive, tagHref } from "@/modules/catalog/data/tags";
import { PopularTags } from "@/modules/catalog/components/popular-tags";
import { TagDirectory } from "@/modules/catalog/components/tag-directory";

afterEach(cleanup);
const allTags = [...POPULAR_TAGS, ...TAG_GROUPS.flatMap(group => group.tags)];

describe("quick tags configuration", () => {
  it("keeps the essential categories in the popular row", () => {
    const ids = POPULAR_TAGS.map(tag => tag.id);
    for (const id of ["all", "desk", "organizer", "phone", "planter", "cable", "gadget", "art", "tools", "home"]) expect(ids).toContain(id);
  });
  it("has no duplicate tags within the row or any group", () => {
    for (const list of [POPULAR_TAGS, ...TAG_GROUPS.map(group => group.tags)]) {
      expect(new Set(list.map(tag => tag.id)).size).toBe(list.length);
    }
  });
  it("lists every tag except All in the grouped directory", () => {
    const grouped = new Set(TAG_GROUPS.flatMap(group => group.tags.map(tag => tag.id)));
    for (const tag of Object.values(TAGS)) if (tag.id !== "all") expect(grouped.has(tag.id)).toBe(true);
  });
  it("has a label for every tag and group", () => {
    const store = en.Store as Record<string, string>;
    for (const key of [...allTags.map(tag => tag.labelKey), ...TAG_GROUPS.map(group => group.labelKey), "allTags"]) {
      expect(store[key], key).toBeTruthy();
    }
  });
});

describe("tag links and active state", () => {
  it("builds search links that keep the chosen sort", () => {
    expect(tagHref(TAGS.phone, "hotScore")).toBe("/shop?q=phone%20stand&sort=hotScore");
    expect(tagHref(TAGS.all, "score")).toBe("/shop?sort=score");
  });
  it("only marks the tag whose query matches the search exactly", () => {
    expect(isTagActive(TAGS.desk, " Desk ")).toBe(true);
    expect(isTagActive(TAGS.desk, "desk organizer")).toBe(false);
    expect(isTagActive(TAGS.organizer, "desk organizer")).toBe(false);
    expect(isTagActive(TAGS.all, "")).toBe(true);
  });
  it("highlights the current tag in the popular row", async () => {
    render(await PopularTags({ keyword: "keychain", sort: "score" }));
    const row = screen.getByRole("navigation", { name: en.Store.quickSearch });
    expect(within(row).getByRole("link", { name: en.Store.tagKeychain }).getAttribute("aria-current")).toBe("page");
    expect(within(row).getByRole("link", { name: en.Store.tagAll }).getAttribute("aria-current")).toBeNull();
    expect(within(row).getAllByRole("link")).toHaveLength(POPULAR_TAGS.length);
  });
  it("opens a grouped directory of every tag", async () => {
    render(await TagDirectory({ keyword: "", sort: "score" }));
    const toggle = screen.getByText(en.Store.allTags);
    const details = toggle.closest("details");
    expect(details?.hasAttribute("open")).toBe(false);
    fireEvent.click(toggle);
    expect(details?.hasAttribute("open")).toBe(true);
    const workshop = screen.getByRole("region", { name: en.Store.groupWorkshop });
    expect(within(workshop).getByRole("link", { name: en.Store.tagGridfinity }).getAttribute("href")).toBe("/shop?q=gridfinity&sort=score");
  });
});
