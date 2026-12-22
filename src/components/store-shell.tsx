import { preconnect } from "react-dom";
import { imageCdnOrigins } from "@/core/commerce/image-delivery";
import { StoreHeader } from "@/components/store-header";
import { StoreFooter } from "@/components/store-footer";
export function StoreShell({ children }: {
    children: React.ReactNode;
}) {
    // Product images load straight from the CDN; open the connection before the first <img> is parsed.
    for (const origin of imageCdnOrigins) preconnect(origin);
    return <>
    <StoreHeader />
    <main className="min-w-0 flex-1">{children}</main>
    <StoreFooter />
    </>;
}
