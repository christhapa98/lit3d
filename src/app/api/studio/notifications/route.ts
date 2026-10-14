import { readCommerceBody } from "@/core/commerce/request-guards";
import { notificationSnapshot, dispatchNotifications, retryNotification } from "@/core/commerce/notification-service";
import { commerceError } from "@/core/commerce/api-error";
export async function GET() { try { return Response.json(await notificationSnapshot()); } catch (error) { return commerceError(error); } }
export async function POST(request: Request) { try { if (request.headers.get("origin") && request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ code: "UNAUTHORIZED" }, { status: 403 }); return Response.json(await dispatchNotifications()); } catch (error) { return commerceError(error); } }

export async function PATCH(request: Request) { try { if (request.headers.get("origin") && request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ code: "UNAUTHORIZED" }, { status: 403 }); return Response.json(await retryNotification(await readCommerceBody(request))); } catch (error) { return commerceError(error); } }
