import type { ReactNode } from "react";
import { ListSkeleton } from "@/components/ui/section-skeletons";

/**
 * SMS page layout, shared by the page and its route placeholder so the
 * placeholder has the same shape and nothing moves when the page arrives.
 */
export function SmsPageShell({ children }: { children: ReactNode }) {
  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl font-semibold md:text-3xl">Send message</h1>
      </div>
      {children}
    </div>
  );
}

export function SmsToolsSkeleton() {
  return <ListSkeleton label="Loading SMS tools…" title="Messages" />;
}
