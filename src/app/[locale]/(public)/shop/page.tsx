import { setRequestLocale } from "next-intl/server";
import { Catalog } from "@/modules/catalog/catalog";
export default async function Page({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<{q?:string;sort?:string}>}){const {locale}=await params;setRequestLocale(locale);const query=await searchParams;return <Catalog keyword={query.q} sort={query.sort}/>;}
