import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

import { PagePending } from "@/components/page-pending";

afterEach(cleanup);

describe("Page pending", () => {
  it("announces loading while the page streams in", () => {
    render(<PagePending />);
    expect(screen.getByRole("status", { name: "loading" })).toBeTruthy();
  });
});
