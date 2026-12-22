import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/core/i18n/request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Self-contained server bundle for the Docker image (see Dockerfile).
  output: "standalone",
  poweredByHeader: false,
  images: {
    qualities: [60, 75],
    formats: ["image/webp"],
    minimumCacheTTL: 7 * 86400,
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
