export function ModulePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-xl text-sm text-[var(--mp-muted)]">{description}</p>
      <div className="portal-card mt-6 p-6 text-sm text-[var(--mp-muted)]">
        This module is not available yet. Its foundation is in place and it will be built in a later phase.
      </div>
    </div>
  );
}
