import { Suspense } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ClerkLogin } from "@/modules/auth/components/clerk-login";
import { StoreShell } from "@/components/store-shell";
export async function AuthModule({ signUp = false }: {
    signUp?: boolean;
}) {
    const t = await getTranslations("Store"), storefront = await getTranslations("Storefront");
    return <StoreShell>
    <div className="app-gutter grid w-full items-center gap-10 py-10 lg:grid-cols-2 lg:gap-16">
    <div><h1 className="mb-8 text-4xl font-medium tracking-tight md:text-5xl">{t(signUp ? "createAccount" : "account")}</h1><div className="relative hidden aspect-[4/3] bg-muted lg:block"><Image src="/print-studio-still-life.webp" alt={storefront("heroImageAlt")} fill sizes="(min-width: 1024px) 48vw, 90vw" className="object-cover" /></div></div><div className="flex min-w-0 justify-center">
    {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? <Suspense><ClerkLogin signUp={signUp}/></Suspense> : <p className="rounded-xl border border-border p-6 text-sm leading-relaxed text-muted-foreground">{t("authSetup")}</p>}</div></div>
    </StoreShell>;
}
