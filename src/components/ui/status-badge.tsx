const toneByStatus: Record<string, string> = {
  active: "info",
  completed: "success",
  overdue: "warning",
  cancelled: "neutral",
  inactive: "neutral",
};

/** Shows a record status as text, with a tone as a secondary cue. */
export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`status-badge status-badge--${toneByStatus[status.toLowerCase()] ?? "neutral"}`}>
      {status}
    </span>
  );
}
