"use client";

import Link from "next/link";
import * as Popover from "@radix-ui/react-popover";
import { CircleUserRound } from "lucide-react";
import { NotificationPopover } from "@/features/notifications/components/local-notifications";

type HeaderLender = {
  companyName: string;
  email: string;
};

export function HeaderActions({ lender }: { lender: HeaderLender | null }) {
  return (
    <div className="flex items-center gap-2 lg:gap-3">
      <NotificationPopover />

      <Popover.Root>
        <Popover.Trigger asChild>
          <button
            aria-label="Account"
            className="flex size-11 items-center justify-center rounded-full border border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] transition hover:bg-[var(--mp-surface-muted)] lg:size-10"
            title="Account"
            type="button"
          >
            <CircleUserRound aria-hidden="true" size={19} strokeWidth={2} />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            aria-label="Account"
            align="end"
            className="z-50 w-[min(18rem,calc(100vw-2rem))] rounded-xl border border-[var(--mp-border)] bg-[var(--mp-surface)] p-4 text-[var(--foreground)] shadow-xl"
            sideOffset={10}
          >
            <h2 className="break-words text-base font-semibold">
              {lender?.companyName ?? "MortgagePro"}
            </h2>
            <p className="mt-0.5 break-words text-sm text-[var(--mp-muted)]">
              {lender?.email || "No email set"}
            </p>
            <Link
              className="mt-4 flex h-10 items-center justify-center rounded-lg bg-[#2563eb] text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
              href="/settings"
            >
              Account settings
            </Link>
            <Popover.Arrow className="fill-[var(--mp-surface)]" />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
