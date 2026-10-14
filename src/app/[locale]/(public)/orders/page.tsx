import { setRequestLocale } from "next-intl/server";
import { Orders } from "@/modules/orders/orders";
export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;setRequestLocale(locale);return <Orders/>;}
