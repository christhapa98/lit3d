import "server-only";
import { connection } from "next/server";
import { auth as clerkAuth } from "@clerk/nextjs/server";
export async function auth() {
    // Never prerender session-dependent pages: the build has no Clerk secret, so they would freeze as signed out.
    await connection();
    if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY)
        return null;
    const { userId } = await clerkAuth();
    return userId ? { user: { id: userId } } : null;
}
