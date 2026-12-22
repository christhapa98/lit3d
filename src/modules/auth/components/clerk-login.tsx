"use client";
import { SignIn, SignUp } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { returnPath } from "@/modules/auth/data/return-path";
export function ClerkLogin({ signUp = false }: {
    signUp?: boolean;
}) {
    // Clerk drops redirect_url when customers switch between sign-in and sign-up, so carry it across.
    const path = returnPath(useSearchParams().get("redirect_url")), query = path ? `?redirect_url=${encodeURIComponent(path)}` : "", destination = path ?? "/orders";
    return signUp ? <SignUp routing="hash" signInUrl={`/login${query}`} fallbackRedirectUrl={destination}/> : <SignIn routing="hash" signUpUrl={`/register${query}`} fallbackRedirectUrl={destination}/>;
}
