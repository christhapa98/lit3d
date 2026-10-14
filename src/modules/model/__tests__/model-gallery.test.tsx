import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
