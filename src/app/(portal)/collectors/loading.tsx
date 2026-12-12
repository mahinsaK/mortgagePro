import { CardSkeletons, ListSkeleton } from "@/components/ui/section-skeletons";
import { CollectorsPageShell } from "@/features/collectors/components/collectors-page-shell";

export default function Loading() {
  return (
    <CollectorsPageShell
      list={<ListSkeleton label="Loading collectors…" />}
      totals={<CardSkeletons count={3} label="Loading collector totals…" />}
    />
  );
}
