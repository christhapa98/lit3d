import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./src/core/lib/security-headers";

const withNextIntl = createNextIntlPlugin("./src/core/i18n/request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Self-contained server bundle for the Docker image (see Dockerfile).
  output: "standalone",
  poweredByHeader: false,
  headers: () => [{
    source: "/:path*",
    headers: securityHeaders({
      appUrl: process.env.NEXT_PUBLIC_APP_URL,
      apiUrl: process.env.NEXT_PUBLIC_API_URL,
      clerkKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      development: process.env.NODE_ENV === "development",
    }),
  }],
  images: {
    qualities: [60, 75],
    formats: ["image/webp"],
    minimumCacheTTL: 7 * 86400,
    maximumDiskCacheSize: 300_000_000,
    // Fewer variants = more cache hits and less Sharp work on the VPS.
    imageSizes: [64, 128, 256, 384],
    deviceSizes: [640, 828, 1080, 1440, 1920],
    remotePatterns: [
      { protocol: "https", hostname: "makerworld.bblmw.com" },
      { protocol: "https", hostname: "public-cdn.bblmw.com" },
      { protocol: "https", hostname: "public-cdn.bambulab.com" },
    ],
  },
};

export default withNextIntl(nextConfig);
