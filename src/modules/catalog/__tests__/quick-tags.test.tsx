import { describe, it, expect, vi } from "vitest";

vi.mock("@/core/i18n/routing", () => ({
  Link: ({ children, href, ...props }: React.ComponentProps<"a">) => <a href={href} {...props}>{children}</a>,
}));

import { POPULAR_TAGS } from "../components/quick-tags";

describe("quick tags configuration", () => {
  it("includes essential categories for Nepal 3D printing", () => {
    const ids = POPULAR_TAGS.map((t) => t.id);
    expect(ids).toContain("all");
    expect(ids).toContain("desk");
    expect(ids).toContain("organizer");
    expect(ids).toContain("phone");
    expect(ids).toContain("planter");
    expect(ids).toContain("cable");
    expect(ids).toContain("gadget");
    expect(ids).toContain("art");
  });

  it("has valid query strings and label keys for all tags", () => {
    for (const tag of POPULAR_TAGS) {
      expect(tag.labelKey).toBeTruthy();
      expect(typeof tag.query).toBe("string");
    }
  });
});
