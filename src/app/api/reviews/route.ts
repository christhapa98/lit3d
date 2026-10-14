import { productReviews, submitReview } from "@/core/commerce/review-service";
import { commerceError } from "@/core/commerce/api-error";
import { guardCommerceRequest, readCommerceBody } from "@/core/commerce/request-guards";
export async function GET(request: Request) { try { await guardCommerceRequest(request, "reviews-read", 60); return Response.json(await productReviews(new URL(request.url).searchParams.get("sku") || "")); } catch (error) { return commerceError(error); } }
export async function POST(request: Request) { try { await guardCommerceRequest(request, "reviews-write", 10); if (request.headers.get("origin") && request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ code: "UNAUTHORIZED" }, { status: 403 }); return Response.json(await submitReview(await readCommerceBody(request))); } catch (error) { return commerceError(error); } }
