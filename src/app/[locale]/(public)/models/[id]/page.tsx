import { setRequestLocale } from "next-intl/server";
import { Model } from "@/modules/model/model";
export default async function Page({params}:{params:Promise<{locale:string;id:string}>}){const {locale,id}=await params;setRequestLocale(locale);return <Model id={id}/>;}

import { modelMetadata } from "@/modules/model/data/model-metadata";
export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) { const { id, locale } = await params; return modelMetadata(id, locale); }
