type SecurityOptions = {
  appUrl?: string;
  apiUrl?: string;
  clerkKey?: string;
  development?: boolean;
};

function originOf(url?: string) {
  try { return url ? new URL(url).origin : ""; }
  catch { return ""; }
}

// A Clerk publishable key is `pk_<live|test>_` plus the base64 of its frontend host and a trailing "$".
export function clerkOrigin(key?: string) {
  const encoded = /^pk_(?:live|test)_(.+)$/.exec(key ?? "")?.[1];
  if (!encoded) return "";
  const host = Buffer.from(encoded, "base64").toString("utf8").replace(/\$$/, "");
  return /^[a-z0-9.-]+\.[a-z]+$/i.test(host) ? `https://${host}` : "";
}

export function contentSecurityPolicy({ apiUrl, clerkKey, development }: SecurityOptions) {
  const clerk = clerkOrigin(clerkKey);
  // Origins from https://clerk.com/docs/guides/secure/best-practices/csp-headers
  const withClerk = (...origins: string[]) => clerk ? origins : [];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Pages are cached, so they cannot carry a per-request nonce; Next's inline scripts need 'unsafe-inline'.
    "script-src": ["'self'", "'unsafe-inline'", development ? "'unsafe-eval'" : "",
      ...withClerk(clerk, "https://challenges.cloudflare.com", "https://*.protect.clerk.com")],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...withClerk("https://img.clerk.com")],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", originOf(apiUrl), development ? "ws:" : "",
      ...withClerk(clerk, "https://*.protect.clerk.com:*"),
      // Clerk only reports telemetry from development instances.
      clerkKey?.startsWith("pk_test_") ? "https://clerk-telemetry.com" : ""],
    "worker-src": ["'self'", "blob:"],
    "frame-src": ["'self'", ...withClerk("https://challenges.cloudflare.com", "https://*.protect.clerk.com")],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives).map(([name, values]) => `${name} ${values.filter(Boolean).join(" ")}`).join("; ");
}

export function securityHeaders(options: SecurityOptions) {
  const headers = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    // Sign-in providers may open a popup, which needs to keep its link to this window.
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ];
  // Browsers remember this for a year. Subdomains are left out: other services may still use plain HTTP.
  if (!options.development && originOf(options.appUrl).startsWith("https://"))
    headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
  return headers;
}
