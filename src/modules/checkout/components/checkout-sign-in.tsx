import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";
import { cn } from "cn";
import { CheckoutPreview } from "@/modules/checkout/components/checkout-preview";
// Clerk reads redirect_url and returns the customer here after signing in or registering.
const returnToCheckout = "?redirect_url=/checkout";
export function CheckoutSignIn() {
  const t = useTranslations("Store"), text = useTranslations("Checkout");
  return <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
    <section className="border-t border-border py-6">
      <h2 className="text-xl font-medium">{text("signInTitle")}</h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{text("signInText")}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/login${returnToCheckout}`} className={cn(buttonVariants(), "h-12 px-6")}>{t("signIn")}</Link>
        <Link href={`/register${returnToCheckout}`} className={cn(buttonVariants({ variant: "outline" }), "h-12 px-6")}>{t("createAccount")}</Link>
      </div>
    </section>
    <CheckoutPreview />
  </div>;
}
