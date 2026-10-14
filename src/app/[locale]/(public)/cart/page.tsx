import { setRequestLocale } from "next-intl/server";
import { Cart } from "@/modules/cart/cart";
export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;setRequestLocale(locale);return <Cart/>;}
