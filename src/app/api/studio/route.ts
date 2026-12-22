import { guardCommerceRequest, readCommerceBody, rejectCrossOrigin } from "@/core/commerce/request-guards";
import { adminSnapshot,saveSettings,updateOrder } from "@/core/commerce/admin-service";
import { commerceError } from "@/core/commerce/api-error";
export async function GET(request: Request){try{const params = new URL(request.url).searchParams;return Response.json(await adminSnapshot({ page: params.get("page") || 1, search: params.get("search") || "" }), { headers: { "Cache-Control": "private, no-store" } });}catch(e){return commerceError(e);}}
export async function PUT(request:Request){try{await guardCommerceRequest(request, "studio");const rejected = rejectCrossOrigin(request); if (rejected) return rejected;return Response.json(await saveSettings(await readCommerceBody(request)));}catch(e){return commerceError(e);}}
export async function PATCH(request:Request){try{await guardCommerceRequest(request, "studio");const rejected = rejectCrossOrigin(request); if (rejected) return rejected;return Response.json(await updateOrder(await readCommerceBody(request)));}catch(e){return commerceError(e);}}
