import {
  DailyCollectionsPageShell,
  DailyCollectionsSkeleton,
} from "@/features/payments/components/daily-collections-page-shell";

export default function Loading() {
  return (
    <DailyCollectionsPageShell>
      <DailyCollectionsSkeleton />
    </DailyCollectionsPageShell>
  );
}
