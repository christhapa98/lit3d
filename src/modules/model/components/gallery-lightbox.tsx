"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { GalleryControls } from "@/components/gallery-controls";
import { cn } from "cn";
import { useSwipe } from "@/modules/model/hooks/use-swipe";
import type { useModelGallery } from "@/modules/model/hooks/use-model-gallery";

export function GalleryLightbox({ gallery, title, children }: {
  gallery: ReturnType<typeof useModelGallery>;
  title: string;
  children: ReactNode;
}) {
  const t = useTranslations("Store");
  const swipe = useSwipe(gallery.previous, gallery.next);
  return (
    <Dialog open={gallery.enlarged} onOpenChange={gallery.setEnlarged}>
      <DialogContent showClose={false} onKeyDown={gallery.navigate}
        className="flex h-[calc(100dvh-2rem)] max-w-none flex-col gap-3 rounded-xl p-3 motion-reduce:transition-none md:p-4">
        <div className="flex items-center justify-between gap-4">
          <DialogTitle className="truncate text-sm font-medium md:text-base">{title}</DialogTitle>
          <DialogClose aria-label={t("closeImage")} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-11 shrink-0 rounded-md")}>
            <X aria-hidden="true" />
          </DialogClose>
        </div>
        <div {...swipe} className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
        {gallery.images.length > 1 && <div className="mx-auto w-44">
          <GalleryControls index={gallery.index} count={gallery.images.length} previous={gallery.previous} next={gallery.next} />
        </div>}
      </DialogContent>
    </Dialog>
  );
}
