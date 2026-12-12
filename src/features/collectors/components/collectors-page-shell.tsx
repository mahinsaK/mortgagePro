import type { ReactNode } from "react";
import { AddCollectorForm } from "@/features/collectors/components/add-collector-form";

/**
 * Collectors page layout, shared by the page and its route placeholder so the
 * placeholder has the same shape and nothing moves when the page arrives.
 */
export function CollectorsPageShell({ list, totals }: { list: ReactNode; totals: ReactNode }) {
  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Collector profiles</h1>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:mb-6 lg:grid-cols-4">
        {totals}
        {/* The fourth card. */}
        <AddCollectorForm />
      </div>

      {list}
    </div>
  );
}
