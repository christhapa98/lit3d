import { guardCommerceRequest, readCommerceBody } from "@/core/commerce/request-guards";
import { quote } from "@/core/commerce/order-service";
import { commerceError } from "@/core/commerce/api-error";
export async function POST(request:Request){try{await guardCommerceRequest(request, "quote");return Response.json(await quote(await readCommerceBody(request)));}catch(error){return commerceError(error);}}
