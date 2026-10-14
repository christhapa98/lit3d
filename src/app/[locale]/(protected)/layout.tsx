import { auth } from "@/core/auth";
import { redirect } from "@/core/i18n/routing";
import { setRequestLocale } from "next-intl/server";
export default async function ProtectedLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){const {locale}=await params;setRequestLocale(locale);if(!(await auth())?.user)redirect({href:"/login",locale});return <>{children}</>;}
