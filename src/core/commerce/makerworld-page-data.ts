import { z } from "zod";

// Bootstrap from the public navigation URLs supplied for this integration.
export const bootstrapBuildId = "0rIRmpkNDStchMOvz-YA_";
const buildSchema = z.string().regex(/^[A-Za-z0-9_-]{1,100}$/);

export function nextDataPath(buildId: string, path: string): string {
  const build = buildSchema.parse(buildId);
  const page = new URL(path, "https://makerworld.com");
  if (page.origin !== "https://makerworld.com" || !(page.pathname === "/en" || page.pathname.startsWith("/en/"))) {
    throw new Error("SOURCE_PATH");
  }
  return `/_next/data/${build}${page.pathname}.json${page.search}`;
}

export function pageDataProps(raw: unknown): Record<string, unknown> {
  return z.object({ pageProps: z.record(z.string(), z.unknown()) }).parse(raw).pageProps;
}

export function pageBuildId(html: string): string {
  const match = html.match(/<script\b(?=[^>]*\bid=["']__NEXT_DATA__["'])[^>]*>([\s\S]*?)<\/script>/i);
  if (!match) throw new Error("SOURCE_FORMAT");
  return z.object({ buildId: buildSchema }).parse(JSON.parse(match[1])).buildId;
}
