import { getImagePreview } from "@/core/commerce/image-preview";
import { timed, withServerTiming } from "@/core/lib/server-timing";

async function handler(request: Request) {
  const params = new URL(request.url).searchParams;
  try {
    const bytes = await timed("preview", () => getImagePreview(params.get("src") ?? "", Number(params.get("w")), Number(params.get("q"))));
    return new Response(bytes as BodyInit, { headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    if (error instanceof Error && error.message === "BUSY") return Response.json({ code: "BUSY" }, { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "5" } });
    return Response.json({ code: error instanceof Error && error.message === "INVALID_IMAGE" ? "INVALID_IMAGE" : "SOURCE_UNAVAILABLE" },
      { status: error instanceof Error && error.message === "INVALID_IMAGE" ? 400 : 502 });
  }
}

export const GET = withServerTiming(handler);
