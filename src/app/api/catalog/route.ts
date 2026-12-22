import { NextResponse } from "next/server";
import { getCatalog } from "@/core/commerce/catalog-service";
import { withServerTiming } from "@/core/lib/server-timing";

async function handler(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "score";
  const offset = Math.max(0, parseInt(searchParams.get("offset") || "0", 10) || 0);

  try {
    const result = await getCatalog(keyword, sort, offset);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=180, stale-while-revalidate=360",
      },
    });
  } catch {
    return NextResponse.json({ models: [], total: 0 }, { status: 500 });
  }
}

export const GET = withServerTiming(handler);
