import axios from "axios";

/** Node GET transport; the shared API client owns parsing, errors and timeouts. */
export async function axiosGet(url: string, init: RequestInit): Promise<Response> {
  const parsed = new URL(url);
  // Plain HTTP only for this machine and the configured upstream proxy (a private container address).
  const proxy = process.env.MAKERWORLD_PROXY_URL;
  const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || (!!proxy && parsed.origin === new URL(proxy).origin);
  if ((parsed.protocol !== "https:" && !isLocal) || (init.method && init.method !== "GET")) {
    throw new Error("AXIOS_GET_ONLY");
  }
  const result = await axios.get<ArrayBuffer>(url, {
    adapter: "http",
    ...(isLocal ? {} : { httpVersion: 2 as const }),
    headers: Object.fromEntries(new Headers(init.headers).entries()),
    signal: init.signal ?? undefined,
    responseType: "arraybuffer",
    maxContentLength: 8 * 1024 * 1024,
    maxRedirects: 0,
    validateStatus: () => true,
  });
  const headers = new Headers();
  for (const [key, value] of Object.entries(result.headers)) {
    // Axios already decompresses the body. Original byte-length/encoding no longer apply.
    if (value !== undefined && !["content-encoding", "content-length"].includes(key.toLowerCase())) {
      headers.set(key, String(value));
    }
  }
  return new Response(result.status === 204 || result.status === 304 ? null : result.data, {
    status: result.status,
    statusText: result.statusText,
    headers,
  });
}
