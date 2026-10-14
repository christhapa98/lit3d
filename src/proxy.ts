import createMiddleware from "next-intl/middleware";
import { clerkMiddleware } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse, type NextFetchEvent } from "next/server";
import { routing } from "@/core/i18n/routing";
const i18n = createMiddleware(routing);
const withClerk = clerkMiddleware(async (_, request) => request.nextUrl.pathname.startsWith("/api/") ? NextResponse.next() : i18n(request));
export default function proxy(request: NextRequest, event: NextFetchEvent) {
    if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY)
        return request.nextUrl.pathname.startsWith("/api/") ? NextResponse.next() : i18n(request);
    return withClerk(request, event);
}
export const config = { matcher: ["/((?!_next|_vercel|.*\\..*).*)", "/api/(.*)"] };
