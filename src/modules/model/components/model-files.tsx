import { useTranslations } from "next-intl";
import { Download, FileText, FileBox } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { modelFileDownloadUrl } from "@/modules/model/data/profile-browser";
import type { ModelFile } from "@/core/commerce/types";
export function ModelFiles({ files, modelId }: { modelId: string; files: ModelFile[] }) {
  const t = useTranslations("Store");
  return <div>
    <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{t("filesIntro")}</p>
    {files.length ? <ul className="divide-y divide-border">{files.map(file => <li key={file.id} className="flex flex-wrap items-center gap-4 py-5">
      {file.kind === "model" ? <FileBox className="size-5 shrink-0 text-muted-foreground" /> : <FileText className="size-5 shrink-0 text-muted-foreground" />}
      <div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{file.name}</p><p className="mt-1 text-xs text-muted-foreground">{file.format}{file.bytes ? ` · ${t("fileMegabytes", { size: Math.round(file.bytes / 1_000_000 * 100) / 100 })}` : ""}</p></div>
      {file.url && <a href={modelFileDownloadUrl(modelId, file.id)} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-md")} aria-label={t("downloadNamedFile", { name: file.name })}>
        <Download />{t("downloadFile")}
      </a>}
    </li>)}</ul> : <p className="py-8 text-sm text-muted-foreground">{t("noModelFiles")}</p>}
  </div>;
}
