"use client";

import { useActionState } from "react";
import { PhoneInput } from "@/components/forms/phone-input";
import { Select } from "@/components/ui/select";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";
import { currencyOptions } from "@/server/lib/currency";
import {
  updateLenderProfileFormAction,
  type UpdateLenderProfileActionState,
} from "@/features/settings/server/lender-settings-actions";

const initialState: UpdateLenderProfileActionState = { status: "idle", message: "" };

export function LenderProfileForm({
  address,
  companyName,
  currency,
  email,
  phone,
  status,
}: {
  address: string;
  companyName: string;
  currency: string;
  email: string;
  phone: string;
  status: string;
}) {
  const [state, action] = useActionState(updateLenderProfileFormAction, initialState);

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {state.status !== "idle" ? (
        <p
          className={`rounded-lg border px-3 py-2 text-sm sm:col-span-2 ${state.status === "error" ? "border-[var(--mp-signout-text)] bg-[var(--mp-signout-hover)] text-[var(--mp-signout-text)]" : "border-[var(--mp-success-text)] bg-[var(--mp-success-bg)] text-[var(--mp-success-text)]"}`}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}

      <label className="text-sm font-medium text-[var(--foreground)]">
        Company name
        <input
          autoComplete="organization"
          className="mt-2 h-11 w-full rounded-lg border border-[var(--mp-border)] bg-[var(--mp-surface)] px-3 text-sm outline-none focus:border-[var(--mp-primary)] focus:ring-2 focus:ring-[#2563eb]/20"
          defaultValue={companyName}
          maxLength={100}
          minLength={2}
          name="company_name"
          placeholder="Colombo Lending (Pvt) Ltd"
          required
        />
        <span className="mt-1 block text-xs font-normal text-[var(--mp-muted)]">The business name shown in your lender workspace.</span>
      </label>

      <ReadOnlyField label="Account email" value={email || "Email not available"} />

      <label className="text-sm font-medium text-[var(--foreground)]">
        Contact phone <span className="font-normal text-[var(--mp-muted)]">(optional)</span>
        <PhoneInput
          className="mt-2 h-11 w-full rounded-lg border border-[var(--mp-border)] bg-[var(--mp-surface)] px-3 text-sm outline-none focus:border-[var(--mp-primary)] focus:ring-2 focus:ring-[#2563eb]/20"
          defaultValue={phone}
          name="phone"
          placeholder="0771234567"
        />
        <span className="mt-1 block text-xs font-normal text-[var(--mp-muted)]">Example: 0771234567 or +94771234567.</span>
      </label>

      <label className="text-sm font-medium text-[var(--foreground)]">
        Business address <span className="font-normal text-[var(--mp-muted)]">(optional)</span>
        <input
          autoComplete="street-address"
          className="mt-2 h-11 w-full rounded-lg border border-[var(--mp-border)] bg-[var(--mp-surface)] px-3 text-sm outline-none focus:border-[var(--mp-primary)] focus:ring-2 focus:ring-[#2563eb]/20"
          defaultValue={address}
          maxLength={200}
          name="address"
          placeholder="No. 25, Galle Road, Colombo 03"
        />
        <span className="mt-1 block text-xs font-normal text-[var(--mp-muted)]">Add a street and town to complete your profile.</span>
      </label>

      <ReadOnlyField label="Account status" value={status} />

      <div>
        <Select
          defaultValue={currency}
          label="App currency"
          name="currency"
          options={currencyOptions.map((option) => ({ value: option.code, label: option.label }))}
        />
        <p className="mt-1 text-xs text-[var(--mp-muted)]">Used to display amounts throughout your workspace.</p>
      </div>

      <div className="sm:col-span-2">
        <PendingSubmitButton
          className="inline-flex h-11 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-wait disabled:opacity-70"
          pendingLabel="Saving profile…"
        >
          Save profile
        </PendingSubmitButton>
      </div>
    </form>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-sm font-medium text-[var(--foreground)]">
      <p>{label}</p>
      <p className="mt-2 flex min-h-11 items-center rounded-lg border border-[var(--mp-border)] bg-[var(--mp-surface-muted)] px-3 text-sm text-[var(--mp-muted)]">
        {value}
      </p>
    </div>
  );
}
