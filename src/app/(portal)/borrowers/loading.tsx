import { ListSkeleton } from "@/components/ui/section-skeletons";
import { BorrowersPageShell } from "@/features/borrowers/components/borrowers-page-shell";

export default function Loading() {
  return (
    <BorrowersPageShell>
      <ListSkeleton label="Loading borrowers…" />
    </BorrowersPageShell>
  );
}
