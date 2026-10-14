import "server-only";
import { auth as clerkAuth } from "@clerk/nextjs/server";
export async function auth() {
    if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || !process.env.CLERK_SECRET_KEY)
        return null;
    const { userId } = await clerkAuth();
    return userId ? { user: { id: userId } } : null;
}
