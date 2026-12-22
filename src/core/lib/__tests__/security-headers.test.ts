import { describe, expect, it } from "vitest";
import { clerkOrigin, contentSecurityPolicy, securityHeaders } from "@/core/lib/security-headers";

const key = (mode: string, host: string) => `pk_${mode}_${Buffer.from(`${host}$`).toString("base64")}`;
const live = key("live", "clerk.shop.test");

function directive(policy: string, name: string) {
  return policy.split("; ").find((part) => part.startsWith(`${name} `))?.split(" ").slice(1) ?? [];
}
function header(options: Parameters<typeof securityHeaders>[0], name: string) {
  return securityHeaders(options).find((item) => item.key === name)?.value;
}

describe("clerkOrigin", () => {
  it("reads the frontend host from the publishable key", () => {
    expect(clerkOrigin(live)).toBe("https://clerk.shop.test");
  });

  it("ignores missing, malformed and policy-breaking keys", () => {
    for (const value of [undefined, "", "sk_live_abc", "pk_live_", key("live", "evil.test; script-src *")])
      expect(clerkOrigin(value)).toBe("");
  });
});

describe("contentSecurityPolicy", () => {
  it("allows Clerk's sign-in, bot check and avatars", () => {
    const policy = contentSecurityPolicy({ clerkKey: live });
    expect(directive(policy, "script-src")).toEqual(expect.arrayContaining(["https://clerk.shop.test", "https://challenges.cloudflare.com"]));
    expect(directive(policy, "connect-src")).toContain("https://clerk.shop.test");
    expect(directive(policy, "frame-src")).toContain("https://challenges.cloudflare.com");
    expect(directive(policy, "img-src")).toContain("https://img.clerk.com");
    expect(policy).not.toContain("telemetry");
  });

  it("allows no outside origin without Clerk or an API", () => {
    expect(contentSecurityPolicy({})).not.toContain("http");
  });

  it("allows only the origin of a separate API", () => {
    expect(directive(contentSecurityPolicy({ apiUrl: "https://api.shop.test/v1" }), "connect-src")).toEqual(["'self'", "https://api.shop.test"]);
    expect(directive(contentSecurityPolicy({ apiUrl: "/api" }), "connect-src")).toEqual(["'self'"]);
  });

  it("allows eval and hot reload in development only", () => {
    const production = contentSecurityPolicy({}), development = contentSecurityPolicy({ development: true });
    expect(production).not.toContain("'unsafe-eval'");
    expect(directive(production, "connect-src")).not.toContain("ws:");
    expect(directive(development, "script-src")).toContain("'unsafe-eval'");
    expect(directive(development, "connect-src")).toContain("ws:");
  });

  it("blocks framing, plugins and foreign form targets", () => {
    const policy = contentSecurityPolicy({ clerkKey: live });
    expect(directive(policy, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(policy, "object-src")).toEqual(["'none'"]);
    expect(directive(policy, "form-action")).toEqual(["'self'"]);
  });
});

describe("securityHeaders", () => {
  it("sends HSTS only for a production HTTPS site", () => {
    const name = "Strict-Transport-Security";
    expect(header({ appUrl: "https://shop.test" }, name)).toBe("max-age=31536000");
    expect(header({ appUrl: "http://localhost:3000" }, name)).toBeUndefined();
    expect(header({ appUrl: "https://shop.test", development: true }, name)).toBeUndefined();
    expect(header({}, name)).toBeUndefined();
  });
});
