import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../messages/en.json";
import { ThemeToggle } from "@/components/theme-toggle";
const mocks = vi.hoisted(() => ({ theme: "dark" as string | undefined, setTheme: vi.fn() }));
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: mocks.theme, setTheme: mocks.setTheme }) }));
afterEach(cleanup);
function toggle() {
  return <NextIntlClientProvider locale="en" messages={messages}><ThemeToggle /></NextIntlClientProvider>;
}

describe("Theme control", () => {
  it("uses a translated label and changes the current theme", () => {
    mocks.theme = "dark";
    render(toggle());
    fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(mocks.setTheme).toHaveBeenCalledWith("light");
  });
  it("hydrates without a label mismatch when the browser restores dark mode", async () => {
    mocks.theme = undefined;
    const container = document.createElement("div");
    container.innerHTML = renderToString(toggle());
    mocks.theme = "dark";
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => { root = hydrateRoot(container, toggle()); });
      expect(error).not.toHaveBeenCalled();
      expect(container.querySelector("button")?.getAttribute("aria-label")).toBe("Switch to light mode");
    } finally {
      await act(async () => { root?.unmount(); });
      error.mockRestore();
    }
  });
});
