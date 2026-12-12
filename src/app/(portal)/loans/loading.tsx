import { ListSkeleton } from "@/components/ui/section-skeletons";
import { LoansPageShell } from "@/features/loans/components/loans-page-shell";

export default function Loading() {
  return (
    <LoansPageShell>
      <ListSkeleton label="Loading loans…" />
    </LoansPageShell>
  );
}
