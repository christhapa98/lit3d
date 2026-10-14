import { guardCommerceRequest, readCommerceBody } from "@/core/commerce/request-guards";
import { getOrders } from "@/core/commerce/order-service";
import { commerceError } from "@/core/commerce/api-error";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){try{const {id}=await params;const order=(await getOrders(id))[0];return order?Response.json(order, { headers: { "Cache-Control": "private, no-store" } }):Response.json({code:"NOT_FOUND"},{status:404});}catch(error){return commerceError(error);}}

import { requestCancellation } from "@/core/commerce/cancellation-service";
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) { try { await guardCommerceRequest(request, "cancellation"); const { id } = await params; if (request.headers.get("origin") && request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ code: "UNAUTHORIZED" }, { status: 403 }); return Response.json(await requestCancellation(id, await readCommerceBody(request))); } catch (error) { return commerceError(error); } }
