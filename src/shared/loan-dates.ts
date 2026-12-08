/** Today in the business time zone, as YYYY-MM-DD. */
export function colomboToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Colombo",
    year: "numeric",
  }).format(now);
}

/**
 * Display cue only: an unfinished loan with money owing whose end date has
 * passed. It matches the overdue filter and never changes the stored status.
 */
export function isPastEndDate(
  loan: { endDate: string; remainingAmount: number; status: string },
  today = colomboToday(),
) {
  const end = new Date(loan.endDate);

  return (
    (loan.status === "active" || loan.status === "overdue") &&
    loan.remainingAmount > 0 &&
    !Number.isNaN(end.getTime()) &&
    end.toISOString().slice(0, 10) < today
  );
}
