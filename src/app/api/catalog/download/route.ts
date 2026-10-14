import { guardCommerceRequest } from "@/core/commerce/request-guards";
import { commerceError } from "@/core/commerce/api-error";
import { downloadModelFile } from "@/core/commerce/model-download";
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  try {
    await guardCommerceRequest(request, "downloads", 20);
    const result = await downloadModelFile(params.get("model") || "", params.get("file") || "");
    if (result.sourceUrl) return Response.redirect(result.sourceUrl, 303);
    return new Response(result.bytes, { headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": result.disposition!,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    if (error instanceof Error && ["RATE_LIMITED", "SETUP_REQUIRED", "DATABASE_ERROR"].includes(error.message)) return commerceError(error);
    const code = error instanceof Error && ["INVALID_FILE", "FILE_NOT_FOUND"].includes(error.message) ? error.message : "SOURCE_UNAVAILABLE";
    return Response.json({ code }, { status: code === "INVALID_FILE" ? 400 : code === "FILE_NOT_FOUND" ? 404 : 502 });
  }
}
