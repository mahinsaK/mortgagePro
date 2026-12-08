const bar = "rounded bg-[var(--mp-neutral-bg)]";

/** Placeholder for a record list card. */
export function ListSkeleton({ label, title }: { label: string; title?: string }) {
  return (
    <div aria-live="polite" className="portal-card overflow-hidden" role="status">
      <span className="sr-only">{label}</span>
      {title ? <div className="border-b border-[var(--mp-border)] px-5 py-4 text-lg font-semibold">{title}</div> : null}
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        {Array.from({ length: 5 }, (_, index) => (
          <div className="flex h-16 items-center gap-4 px-5" key={index}>
            <div className={`${bar} h-3 w-1/3`} />
            <div className={`${bar} h-3 w-1/4`} />
            <div className={`${bar} ml-auto h-3 w-16`} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Placeholder summary cards. Place inside the grid that will hold the real cards. */
export function CardSkeletons({ count, label }: { count: number; label: string }) {
  return Array.from({ length: count }, (_, index) => (
    <div aria-live="polite" className="portal-card p-4 lg:p-5" key={index} role={index === 0 ? "status" : undefined}>
      {index === 0 ? <span className="sr-only">{label}</span> : null}
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className={`${bar} h-3 w-2/3`} />
        <div className={`${bar} mt-4 h-6 w-1/3`} />
      </div>
    </div>
  ));
}

/** Placeholder for a few lines of text or form fields. */
export function LinesSkeleton({ label }: { label: string }) {
  return (
    <div aria-live="polite" role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-3 motion-safe:animate-pulse">
        <div className={`${bar} h-7 w-48 max-w-full`} />
        <div className={`${bar} h-4 w-72 max-w-full`} />
        <div className={`${bar} h-4 w-60 max-w-full`} />
      </div>
    </div>
  );
}
