import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
const mocks = vi.hoisted(() => ({ signIn: vi.fn(), signUp: vi.fn(), query: "" }));
vi.mock("@clerk/nextjs", () => ({ SignIn: (props: object) => { mocks.signIn(props); return null; }, SignUp: (props: object) => { mocks.signUp(props); return null; } }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(mocks.query) }));
import { ClerkLogin } from "@/modules/auth/components/clerk-login";
beforeEach(() => { vi.clearAllMocks(); mocks.query = ""; });
describe("Return after sign-in", () => {
  it("keeps the checkout destination across sign-in and sign-up", () => {
    mocks.query = "redirect_url=/checkout";
    render(<><ClerkLogin /><ClerkLogin signUp /></>);
    expect(mocks.signIn).toHaveBeenCalledWith(expect.objectContaining({ signUpUrl: "/register?redirect_url=%2Fcheckout", fallbackRedirectUrl: "/checkout" }));
    expect(mocks.signUp).toHaveBeenCalledWith(expect.objectContaining({ signInUrl: "/login?redirect_url=%2Fcheckout", fallbackRedirectUrl: "/checkout" }));
  });
  it.each(["", "redirect_url=https://evil.example", "redirect_url=//evil.example", "redirect_url=/%5Cevil.example"])("falls back to orders for %s", query => {
    mocks.query = query;
    render(<ClerkLogin />);
    expect(mocks.signIn).toHaveBeenCalledWith(expect.objectContaining({ signUpUrl: "/register", fallbackRedirectUrl: "/orders" }));
  });
});
