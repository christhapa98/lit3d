import { guardCommerceRequest, readCommerceBody } from "@/core/commerce/request-guards";
import { getOrders,placeOrder } from "@/core/commerce/order-service";
import { commerceError } from "@/core/commerce/api-error";
export async function POST(request:Request){try{await guardCommerceRequest(request, "orders");const origin=request.headers.get("origin");if(origin&&origin!==new URL(request.url).origin)return Response.json({code:"UNAUTHORIZED"},{status:403});return Response.json(await placeOrder(await readCommerceBody(request)),{status:201});}catch(error){return commerceError(error);}}
export async function GET(request: Request){try{return Response.json(await getOrders(undefined, Number(new URL(request.url).searchParams.get("page") || 1)), { headers: { "Cache-Control": "private, no-store" } });}catch(error){return commerceError(error);}}
