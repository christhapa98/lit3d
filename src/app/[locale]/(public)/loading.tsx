import { PagePending } from "@/components/page-pending";

// Lets <Link> prefetch every dynamic store route down to this shell, so clicks paint instantly.
export default function Loading() {
  return <PagePending />;
}
