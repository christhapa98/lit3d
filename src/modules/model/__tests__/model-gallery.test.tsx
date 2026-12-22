import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { ModelGallery } from "@/modules/model/components/model-gallery";
vi.mock("next/image", () => ({ default: ({src,alt,loader}: {src:string;alt:string;loader?:(p:{src:string;width:number;quality:number})=>string}) =>
  <span role="img" aria-label={alt} data-src={loader ? loader({src,width:640,quality:75}) : src} /> }));
afterEach(cleanup);
const gif = "https://makerworld.bblmw.com/lamp.gif";
function gallery(images = [gif]) {
  render(<NextIntlClientProvider locale="en" messages={messages}><ModelGallery images={images} title="Lamp" /></NextIntlClientProvider>);
}

describe("Animation downloads on demand", () => {
  it("shows a small still first and loads the original animation only after play", () => {
    gallery();
    expect(screen.getByRole("img").getAttribute("data-src")).toContain("/api/catalog/image?");
    fireEvent.click(screen.getByRole("button", {name:"Play animation"}));
    expect(screen.getByRole("img").getAttribute("data-src")).toBe(gif);
    fireEvent.click(screen.getByRole("button", {name:"Show still image"}));
    expect(screen.getByRole("img").getAttribute("data-src")).toContain("/api/catalog/image?");
  });
  it("stops playing when navigating to another image and returning", () => {
    gallery([gif,"https://makerworld.bblmw.com/photo.jpg"]);
    fireEvent.click(screen.getByRole("button", {name:"Play animation"}));
    fireEvent.click(screen.getByRole("button", {name:"Next image"}));
    expect(screen.queryByRole("button", {name:"Show still image"})).toBeNull();
    fireEvent.click(screen.getByRole("button", {name:"Previous image"}));
    expect(screen.getByRole("button", {name:"Play animation"})).toBeTruthy();
  });
  it("does not display animation controls for static images", () => {
    gallery(["https://makerworld.bblmw.com/photo.jpg"]);
    expect(screen.queryByRole("button", {name:"Play animation"})).toBeNull();
  });
});

const photos = [1, 2, 3].map(id => `https://makerworld.bblmw.com/photo-${id}.jpg`);
const enlarge = () => fireEvent.click(screen.getByRole("button", { name: "Enlarge image" }));

describe("Gallery navigation", () => {
  it("moves with arrow keys", () => {
    gallery(photos);
    const thumbnail = screen.getByRole("button", { name: "View image 1" });
    fireEvent.keyDown(thumbnail, { key: "ArrowRight" });
    expect(screen.getByRole("status").textContent).toBe("2 / 3");
    fireEvent.keyDown(thumbnail, { key: "ArrowLeft" });
    expect(screen.getByRole("status").textContent).toBe("1 / 3");
  });
  it("moves on a horizontal swipe but ignores vertical scrolling and pinches", () => {
    gallery(photos);
    const image = screen.getByRole("img", { name: "Lamp, image 1" });
    const swipe = (x: number, y: number, fingers = 1) => {
      fireEvent.touchStart(image, { touches: Array.from({ length: fingers }, () => ({ clientX: 200, clientY: 200 })) });
      fireEvent.touchEnd(image, { changedTouches: [{ clientX: x, clientY: y }] });
    };
    swipe(150, 50);
    swipe(100, 200, 2);
    expect(screen.getByRole("status").textContent).toBe("1 / 3");
    swipe(100, 210);
    expect(screen.getByRole("status").textContent).toBe("2 / 3");
  });
  it.each([["vertical", "scrollHeight", "offsetTop", "scrollTop"], ["horizontal", "scrollWidth", "offsetLeft", "scrollLeft"]] as const)(
    "scrolls a %s list to the active thumbnail", async (_, size, offset, position) => {
      gallery(photos);
      const thumbnail = screen.getByRole("button", { name: "View image 2" });
      const list = thumbnail.parentElement!;
      Object.defineProperty(list, size, { value: 900 });
      Object.defineProperty(thumbnail, offset, { value: 500 });
      fireEvent.click(screen.getByRole("button", { name: "Next image" }));
      await waitFor(() => expect(list[position]).toBe(500));
    });
});

describe("Enlarged view", () => {
  it("opens on the current image, moves one image per key press, and closes", async () => {
    gallery(photos);
    enlarge();
    const dialog = await screen.findByRole("dialog", { name: "Lamp" });
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(within(dialog).getByRole("status").textContent).toBe("2 / 3");
    fireEvent.click(within(dialog).getByRole("button", { name: "Close enlarged image" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("status").textContent).toBe("2 / 3");
  });
  it("hides navigation when there is one image", async () => {
    gallery([photos[0]]);
    enlarge();
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByRole("button", { name: "Next image" })).toBeNull();
  });
});
