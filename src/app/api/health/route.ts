import { commerceHealth } from "@/core/commerce/health-service";
import { commerceError } from "@/core/commerce/api-error";
export async function GET() { return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } }); }
export async function POST(request: Request) {
  try {
    const health = await commerceHealth(request);
    return Response.json(health, { status: health.ready ? 200 : 503, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) { return commerceError(error); }
}
