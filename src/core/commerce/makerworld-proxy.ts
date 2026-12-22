import "server-only";

/** Proxy (scripts/makerworld-proxy.py) for all upstream MakerWorld traffic. Docker sets MAKERWORLD_PROXY_URL (see compose.yaml). */
export const proxyOrigin = new URL(process.env.MAKERWORLD_PROXY_URL || "http://127.0.0.1:4000").origin;

/** Rewrite an upstream URL to the local proxy, keeping the origin in a header. */
export function viaProxy(url: string) {
  const parsed = new URL(url);
  return {
    url: `${proxyOrigin}${parsed.pathname}${parsed.search}`,
    headers: { "X-Upstream-Host": parsed.host },
  };
}
