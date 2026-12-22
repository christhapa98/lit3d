import { setRequestLocale } from "next-intl/server";
import { Model } from "@/modules/model/model";
import { modelMetadata } from "@/modules/model/data/model-metadata";

// Each model page renders on first visit, then is served as static HTML (ISR).
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <Model id={id} />;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale } = await params;
  return modelMetadata(id, locale);
}
