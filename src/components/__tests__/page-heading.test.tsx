import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PageHeading } from "@/components/page-heading";

afterEach(cleanup);

describe("Page heading", () => {
  it("exposes a page title and its introduction", () => {
    render(<PageHeading title="Explore models">Choose an object to print.</PageHeading>);
    expect(screen.getByRole("heading", { level: 1, name: "Explore models" })).toBeTruthy();
    expect(screen.getByText("Choose an object to print.")).toBeTruthy();
  });

  it("supports pages with only a title", () => {
    render(<PageHeading title="Your cart" />);
    expect(screen.getByRole("heading", { level: 1, name: "Your cart" })).toBeTruthy();
  });
});
