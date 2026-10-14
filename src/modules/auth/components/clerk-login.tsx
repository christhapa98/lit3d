"use client";
import { useLocale } from "next-intl";
import { SignIn, SignUp } from "@clerk/nextjs";
export function ClerkLogin({ signUp = false }: {
    signUp?: boolean;
}) {
    const locale = useLocale();
    return signUp ? <SignUp routing="hash" signInUrl={`/${locale}/login`} fallbackRedirectUrl={`/${locale}/orders`}/> : <SignIn routing="hash" signUpUrl={`/${locale}/register`} fallbackRedirectUrl={`/${locale}/orders`}/>;
}
