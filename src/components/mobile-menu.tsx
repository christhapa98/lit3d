"use client";

import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export function MobileMenu({ children }: { children: ReactNode }) {
  const t = useTranslations("Store");
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="icon" className="size-11 rounded-md xl:hidden" />} aria-label={t("openMenu")}>
        <Menu />
      </DialogTrigger>
      <DialogContent showClose={false} className="max-h-[90dvh] overflow-y-auto rounded-xl motion-reduce:transition-none">
        <div className="flex items-center justify-between gap-4">
          <DialogTitle>{t("navigation")}</DialogTitle>
          <DialogClose render={<Button variant="ghost" size="icon" className="size-11 rounded-md" />} aria-label={t("closeMenu")}>
            <X />
          </DialogClose>
        </div>
        <DialogDescription className="sr-only">{t("menuDescription")}</DialogDescription>
        <div className="mt-4" onClickCapture={event => {
          if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}>
          {children}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </DialogContent>
    </Dialog>
  );
}
