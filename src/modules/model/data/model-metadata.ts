import { getModel } from "@/core/commerce/makerworld";
import type { Metadata } from "next";
export async function modelMetadata(id: string, locale: string): Promise<Metadata> {
  const model = await getModel(id).catch(() => null);
  if (!model) return { robots: { index: false } };
  const path = `/${locale}/models/${id}`;
  return { title: model.title, description: model.description.slice(0, 160), alternates: { canonical: path }, openGraph: { title: model.title, description: model.description.slice(0, 160), url: path, images: model.image ? [{ url: model.image, alt: model.title }] : [] } };
}
