import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/core/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    qualities: [60, 75],
    formats: ["image/webp"],
    minimumCacheTTL: 86400,
    imageSizes: [32, 48, 64, 80, 96, 128, 160, 192, 256, 320, 384, 480, 576],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048, 3840],
    remotePatterns: [
      { protocol: "https", hostname: "makerworld.bblmw.com" },
      { protocol: "https", hostname: "public-cdn.bblmw.com" },
      { protocol: "https", hostname: "public-cdn.bambulab.com" },
    ],
  },
};

export default withNextIntl(nextConfig);
