"use client";

import Link from "next/link";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Check, CircleUserRound, Monitor, Moon, Sun } from "lucide-react";
import { NotificationPopover } from "@/features/notifications/components/local-notifications";

type HeaderLender = {
  companyName: string;
  email: string;
  contactInfo: string;
  status: string;
};

export function HeaderActions({
  lender,
  theme,
  themePreference,
  onChangeTheme,
}: {
  lender: HeaderLender | null;
  theme: "light" | "dark";
  themePreference: "light" | "dark" | "system";
  onChangeTheme: (theme: "light" | "dark" | "system") => void;
}) {
  const contactInfo = parseContactInfo(lender?.contactInfo ?? "");

  return (
    <Tooltip.Provider delayDuration={150}>
      <div className="flex items-center gap-2 lg:gap-3">
        <Popover.Root>
          <Popover.Trigger asChild>
            <button aria-label={`Appearance: ${themePreference === "system" ? `system (${theme})` : theme}`} className="flex size-11 items-center justify-center gap-2 rounded-full border border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] transition-colors hover:bg-[var(--mp-surface-muted)] sm:w-auto sm:px-3 lg:h-10" type="button">
              {theme === "dark" ? <Moon aria-hidden="true" size={18} /> : <Sun aria-hidden="true" size={18} />}
              <span className="hidden text-sm font-medium sm:inline">{themePreference === "system" ? "System" : theme === "dark" ? "Dark" : "Light"}</span>
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content align="end" className="z-50 w-48 rounded-xl border border-[var(--mp-border)] bg-[var(--mp-surface)] p-2 text-[var(--foreground)] shadow-xl" sideOffset={10}>
              <p className="px-2 py-2 text-xs font-semibold text-[var(--mp-muted)]">Appearance</p>
              {(["light", "dark", "system"] as const).map((option) => {
                const Icon = option === "light" ? Sun : option === "dark" ? Moon : Monitor;
                return <button aria-pressed={themePreference === option} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-sm hover:bg-[var(--mp-surface-muted)] aria-pressed:bg-[var(--mp-surface-muted)]" key={option} onClick={() => onChangeTheme(option)} type="button">
                  <Icon aria-hidden="true" size={17} />
                  <span className="flex-1 capitalize">{option}</span>
                  {themePreference === option ? <Check aria-hidden="true" size={16} /> : null}
                </button>;
              })}
              <p className="px-2 py-2 text-xs leading-4 text-[var(--mp-muted)]" role="status">{themePreference === "system" ? `Following device: ${theme}` : `${themePreference === "dark" ? "Dark" : "Light"} mode selected`}</p>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        <NotificationPopover />

        <Popover.Root>
          <PopoverIconButton label="Account">
            <CircleUserRound aria-hidden="true" size={19} strokeWidth={2} />
          </PopoverIconButton>
          <Popover.Portal>
            <Popover.Content
              align="end"
              className="z-50 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-[var(--mp-border)] bg-[var(--mp-surface)] p-4 text-[var(--foreground)] shadow-xl"
              sideOffset={10}
            >
              <h2 className="break-words text-base font-semibold">
                {lender?.companyName ?? "MortgagePro"}
              </h2>
              <p className="mt-0.5 break-words text-sm text-[var(--mp-muted)]">
                {lender?.email || "No email set"}
              </p>
              <dl className="mt-4 space-y-3 border-t border-[var(--mp-border)] pt-4 text-sm">
                <ProfileDetail
                  label="Contact number"
                  value={contactInfo.phone || "Not set"}
                />
                <ProfileDetail
                  label="Address"
                  value={contactInfo.address || "Not set"}
                />
              </dl>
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
    </Tooltip.Provider>
  );
}

function parseContactInfo(value: string) {
  if (!value) {
    return { phone: "", address: "" };
  }

  try {
    const parsed = JSON.parse(value) as Record<string, string>;
    return {
      phone: parsed.phone ?? "",
      address: [parsed.address, parsed.area].filter(Boolean).join(" / "),
    };
  } catch {
    return { phone: value, address: "" };
  }
}

function PopoverIconButton({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Popover.Trigger asChild>
          <button
            aria-label={label}
            className="flex size-11 items-center justify-center rounded-full border border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] transition hover:bg-[var(--mp-surface-muted)] lg:size-10"
            type="button"
          >
            {children}
          </button>
        </Popover.Trigger>
      </Tooltip.Trigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip.Root>
  );
}

function TooltipContent({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip.Portal>
      <Tooltip.Content
        className="z-50 rounded-md bg-[#15191f] px-2.5 py-1.5 text-xs font-medium text-white shadow-sm"
        sideOffset={8}
      >
        {children}
        <Tooltip.Arrow className="fill-[#15191f]" />
      </Tooltip.Content>
    </Tooltip.Portal>
  );
}

function ProfileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-[var(--mp-muted)]">{label}</dt>
      <dd className="mt-0.5 break-words font-medium">{value}</dd>
    </div>
  );
}
