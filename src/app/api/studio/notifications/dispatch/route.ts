import { dispatchScheduledNotifications } from "@/core/commerce/notification-service";
import { commerceError } from "@/core/commerce/api-error";
export async function POST(request: Request) {
  try {
    return Response.json(await dispatchScheduledNotifications(request), { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) { return commerceError(error); }
}
export const GET = POST;
