"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Modal } from "@/components/ui/modal";
import Link from "next/link";
import { Briefcase, CircleDollarSign, LoaderCircle, TriangleAlert, Users } from "lucide-react";
import { useState } from "react";
import type { DashboardLoan } from "@/features/dashboard/server/dashboard-service";
import { DashboardLoanDetailsDialog } from "@/features/dashboard/components/dashboard-loan-details-dialog";

type DashboardStat = {
  label: string;
  value: string;
  change: string;
};

export function LenderDashboardStats({
  stats,
  today,
}: {
  stats: DashboardStat[];
  today: string;
}) {
  const [showOverdueLoans, setShowOverdueLoans] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<DashboardLoan | null>(null);
  const [overdueLoans, setOverdueLoans] = useState<DashboardLoan[]>([]);
  const [loadedTotal, setLoadedTotal] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const overdueTotal = Number(
    stats.find((stat) => stat.label === "Overdue loans")?.value ?? 0,
  );
  const displayedTotal = loadedTotal ?? overdueTotal;

  async function openOverdueLoans() {
    setShowOverdueLoans(true);
    if (loadedTotal !== null || isLoading) {
      return;
    }

    await loadOverdueLoans();
  }

  async function loadOverdueLoans() {
    setIsLoading(true);
    setLoadError("");

    try {
      const response = await fetch(
        `/api/dashboard/overdue-loans?asOf=${encodeURIComponent(today)}`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        throw new Error("Overdue loans are unavailable.");
      }

      const result = (await response.json()) as {
        loans: DashboardLoan[];
        total: number;
      };
      setOverdueLoans(result.loans);
      setLoadedTotal(result.total);
    } catch {
      setLoadError("Overdue loans could not be loaded. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat, index) => {
          if (stat.label === "Today's collection") {
            return (
              <Link
                className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2"
                href={`/payments/daily?date=${today}`}
                key={`${stat.label}-${index}`}
              >
                <StatCard stat={stat} />
              </Link>
            );
          }

          if (stat.label === "Overdue loans") {
            return (
              <button
                className="portal-card portal-card--interactive flex min-h-28 flex-col p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-2 disabled:cursor-default sm:min-h-36 sm:p-5"
                disabled={overdueTotal === 0}
                key={`${stat.label}-${index}`}
                onClick={openOverdueLoans}
                type="button"
              >
                <StatHeading label={stat.label} />
                <span className={`mt-3 block text-xl font-semibold tracking-tight tabular-nums sm:mt-5 sm:text-3xl xl:text-2xl 2xl:text-3xl ${overdueTotal > 0 ? "text-[var(--mp-signout-text)]" : ""}`}>
                  {stat.value}
                </span>
                <span className={`mt-2 hidden text-sm sm:block ${overdueTotal > 0 ? "status-warning-text" : "status-muted-text"}`}>
                  {stat.change}
                </span>
              </button>
            );
          }

          return <StatCard key={`${stat.label}-${index}`} stat={stat} />;
        })}
      </div>

      {showOverdueLoans && !selectedLoan ? (
                <Modal onClose={() => setShowOverdueLoans(false)}>
          <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[#dfe5ec] bg-white px-4 py-4 sm:px-6 sm:py-5">
            <div>
              <p className="text-sm font-medium text-[#b45309]">
                Needs attention
              </p>
              <Dialog.Title className="mt-1 text-2xl font-semibold">
                Overdue loans
              </Dialog.Title>
              <p className="mt-1 text-sm text-[#657386]">
                {displayedTotal} {displayedTotal === 1 ? "loan has" : "loans have"} passed the end date.
              </p>
            </div>
            <button
              className="shrink-0 rounded-md border border-[#cfd8e3] px-3 py-2 text-sm font-medium text-[#2d3745] transition hover:bg-[#f8fafc]"
              onClick={() => setShowOverdueLoans(false)}
              type="button"
            >
              Close
            </button>
          </div>
          <div className={overdueLoans.length > 0 ? "divide-y divide-[#eef2f6]" : undefined}>
            {isLoading ? (
              <p
                className="flex items-center gap-2 p-6 text-sm text-[#657386]"
                role="status"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="animate-spin text-[#2563eb]"
                  size={17}
                />
                Loading overdue loans…
              </p>
            ) : null}
            {!isLoading && loadError ? (
              <div className="p-6">
                <p className="text-sm text-[#b91c1c]">{loadError}</p>
                <button
                  className="mt-3 h-10 rounded-md border border-[#cfd8e3] px-4 text-sm font-semibold text-[#1d4ed8] transition hover:bg-[#f8fafc]"
                  onClick={loadOverdueLoans}
                  type="button"
                >
                  Try again
                </button>
              </div>
            ) : null}
            {!isLoading && !loadError ? overdueLoans.map((loan) => (
              <button
                className="block w-full p-4 text-left transition hover:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1d4ed8] sm:px-6"
                key={loan.id}
                onClick={() => setSelectedLoan(loan)}
                type="button"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-[#15191f]">
                      {loan.borrower}
                    </p>
                    <p className="mt-1 text-sm text-[#657386]">
                      Ended {loan.endDate}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#657386]">
                      Remaining
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#b91c1c]">
                      {loan.remainingAmount}
                    </p>
                  </div>
                </div>
                <span className="mt-3 block text-sm font-semibold text-[#1d4ed8]">
                  View loan details
                </span>
              </button>
            )) : null}
          </div>
          <div className="sticky bottom-0 border-t border-[#dfe5ec] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <Link
              className="flex h-10 items-center justify-center rounded-md border border-[#cfd8e3] text-sm font-semibold text-[#1d4ed8] transition hover:bg-[#f8fafc]"
              href={`/loans?attention=overdue&asOf=${today}`}
            >
              View all overdue loans
            </Link>
          </div>
        </Modal>
      ) : null}

      {selectedLoan ? (
        <DashboardLoanDetailsDialog
          loan={selectedLoan}
          onClose={() => setSelectedLoan(null)}
        />
      ) : null}
    </>
  );
}

const statStyles: Record<string, { icon: typeof Users; tone: string }> = {
  "Total borrowers": { icon: Users, tone: "bg-[var(--mp-info-bg)] text-[var(--mp-info-text)]" },
  "Active loans": { icon: Briefcase, tone: "bg-[var(--mp-info-bg)] text-[var(--mp-info-text)]" },
  "Today's collection": { icon: CircleDollarSign, tone: "bg-[var(--mp-success-bg)] text-[var(--mp-success-text)]" },
  "Overdue loans": { icon: TriangleAlert, tone: "bg-[var(--mp-signout-hover)] text-[var(--mp-signout-text)]" },
};

function StatHeading({ label }: { label: string }) {
  const style = statStyles[label];
  const Icon = style?.icon;

  return (
    <span className="flex items-start justify-between gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#657386] sm:text-xs">
        {label}
      </span>
      {Icon ? (
        <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-11 ${style.tone}`}>
          <Icon className="size-4 sm:size-5" />
        </span>
      ) : null}
    </span>
  );
}

function StatCard({ stat }: { stat: DashboardStat }) {
  return (
    <article className="portal-card h-full min-h-28 p-4 sm:min-h-36 sm:p-5">
      <StatHeading label={stat.label} />
      <p className="mt-3 break-words text-sm font-semibold tracking-tight tabular-nums min-[360px]:text-xl sm:mt-5 sm:text-3xl xl:text-2xl 2xl:text-3xl">
        {stat.value}
      </p>
      <p className="status-muted-text mt-2 hidden text-sm sm:block">
        {stat.change}
      </p>
    </article>
  );
}
