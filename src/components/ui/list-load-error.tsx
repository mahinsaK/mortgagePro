/** A failed list request, with a way to retry. Rows already loaded stay above it. */
export function ListLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--mp-border)] p-4 text-sm" role="alert">
      <p className="status-warning-text font-medium">{message}</p>
      <button
        className="min-h-11 rounded-md border border-[var(--mp-border)] px-4 font-semibold text-[var(--mp-primary)] transition hover:bg-[var(--mp-row-hover)]"
        onClick={onRetry}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}
