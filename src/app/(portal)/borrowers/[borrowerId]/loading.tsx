import { ListSkeleton, LinesSkeleton } from "@/components/ui/section-skeletons";

export default function Loading() {
  return (
    <div className="space-y-6">
      <LinesSkeleton label="Loading borrower profile…" />
      <ListSkeleton label="Loading loans…" title="Loans" />
    </div>
  );
}
