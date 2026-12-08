import Link from "next/link";
import { Check } from "lucide-react";
import type { SetupProgress } from "@/features/dashboard/server/setup-progress-service";

const STEPS = [
  { key: "borrower", title: "Add your first borrower", hint: "Their name and phone number.", href: "/borrowers", link: "Open Borrowers" },
  { key: "loan", title: "Create a loan", hint: "Open a borrower's profile and choose Create loan.", href: "/borrowers", link: "Choose a borrower" },
  { key: "collector", title: "Add a collector", hint: "They sign in to scan loan QR codes.", href: "/collectors", link: "Open Collectors" },
  { key: "payment", title: "Record the first payment", hint: "Share the loan QR code; the collector scans it.", href: "/loans", link: "Find the QR code" },
] as const;

/** Shows what is left to set up. Disappears once every step is done. */
export function SetupChecklist({ progress }: { progress: SetupProgress }) {
  const done = STEPS.filter((step) => progress[step.key]).length;
  if (done === STEPS.length) return null;
  const nextKey = STEPS.find((step) => !progress[step.key])?.key;

  return (
    <section aria-labelledby="setup-title" className="portal-card mb-4 p-4 sm:mb-6 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold" id="setup-title">Finish setting up</h2>
        <p className="text-sm text-[var(--mp-muted)]">{done} of {STEPS.length} done</p>
      </div>
      <div aria-label="Setup progress" aria-valuemax={STEPS.length} aria-valuemin={0} aria-valuenow={done} className="record-progress" role="progressbar">
        <span style={{ width: `${(done / STEPS.length) * 100}%` }} />
      </div>
      <ol className="mt-3 divide-y divide-[var(--mp-border)]">
        {STEPS.map((step, index) => {
          const complete = progress[step.key];
          return (
            <li className="flex flex-wrap items-center gap-3 py-3" key={step.key}>
              <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${complete ? "bg-[var(--mp-success-bg)] text-[var(--mp-success-text)]" : "bg-[var(--mp-neutral-bg)] text-[var(--mp-neutral-text)]"}`}>
                {complete ? <Check size={16} /> : index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{step.title}<span className="sr-only">{complete ? " (done)" : " (not done)"}</span></p>
                {complete ? null : <p className="text-sm text-[var(--mp-muted)]">{step.hint}</p>}
              </div>
              {step.key === nextKey ? (
                <Link className="inline-flex min-h-11 items-center rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)]" href={step.href}>
                  {step.link}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
