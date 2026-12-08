/** Shared visual cues for lender record lists. Details remain readable without them. */
export function RecordAvatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="record-avatar">
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export function RecordProgress({ percent }: { percent: number }) {
  const boundedPercent = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 0;

  return (
    <span aria-hidden="true" className="record-progress">
      <span style={{ width: `${boundedPercent}%` }} />
    </span>
  );
}
