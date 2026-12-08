import { Suspense, type ReactNode } from "react";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";

/** Loads one part of a page on its own: its own placeholder and its own retry. */
export function PageSection({
  children,
  errorActions,
  errorClassName,
  errorTitle,
  fallback,
}: {
  children: ReactNode;
  errorActions?: ReactNode;
  errorClassName?: string;
  errorTitle?: string;
  fallback: ReactNode;
}) {
  return (
    <SectionErrorBoundary actions={errorActions} className={errorClassName} title={errorTitle}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </SectionErrorBoundary>
  );
}
