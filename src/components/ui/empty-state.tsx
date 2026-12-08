import Link from "next/link";

/** An empty list: says why it is empty and what to do next. */
export function EmptyState({
  action,
  hint,
  title,
}: {
  action?: { href: string; label: string };
  hint: string;
  title: string;
}) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="text-base font-semibold text-[var(--foreground)]">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[var(--mp-muted)]">{hint}</p>
      {action ? (
        <Link
          className="mt-4 inline-flex min-h-11 items-center rounded-md border border-[var(--mp-border)] px-4 text-sm font-semibold text-[var(--mp-primary)] transition hover:bg-[var(--mp-row-hover)]"
          href={action.href}
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
