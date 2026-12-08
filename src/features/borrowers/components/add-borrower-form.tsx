"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Plus, X } from "lucide-react";
import { useActionState } from "react";
import { createBorrowerAction } from "@/features/borrowers/server/borrower-actions";
import { PhoneInput } from "@/components/forms/phone-input";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";

export function AddBorrowerForm() {
  const [state, action] = useActionState(createBorrowerAction, { error: "" });

  return (
    <div className="shrink-0">
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-4 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]" type="button">
            <Plus aria-hidden="true" size={18} />
            Add borrower
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45" />
          <Dialog.Content className="form-sheet fixed inset-x-0 bottom-0 z-50 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-t-2xl border border-[#dfe5ec] bg-white text-[#15191f] shadow-xl sm:left-1/2 sm:top-1/2 sm:bottom-auto sm:w-[min(620px,calc(100vw-32px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg">
            <div className="form-sheet-header flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="text-lg font-semibold">
                  Add borrower
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  Create a borrower profile for this lender.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  aria-label="Close"
                  className="flex size-11 items-center justify-center rounded-md border border-[#dfe5ec] text-[#657386] transition hover:bg-[#f8fafc] sm:size-10"
                  type="button"
                >
                  <X aria-hidden="true" size={17} />
                </button>
              </Dialog.Close>
            </div>

            <form
              action={action}
              className="grid gap-3 sm:grid-cols-2 sm:gap-4"
            >
              <Field label="Name" name="name" placeholder="Nimal Perera" required />
              <Field
                label="Business"
                name="business_name"
                placeholder="Perera Hardware, Kandy"
              />
              <PhoneField name="phone" />
              <Field label="Address" name="address" placeholder="No. 12, Peradeniya Road, Kandy" />
              {state.error ? <p className="rounded-lg border border-[#fecaca] px-3 py-2 text-sm text-[#b91c1c] sm:col-span-2" role="alert">{state.error}</p> : null}
              <div className="form-sheet-footer sm:col-span-2">
                <PendingSubmitButton
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-wait disabled:opacity-70"
                  pendingLabel="Adding borrower…"
                >
                  Add borrower
                </PendingSubmitButton>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function PhoneField({ name }: { name: string }) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      Phone
      <PhoneInput
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        name={name}
        placeholder="0771234567"
      />
      <span className="mt-1 block text-xs font-normal text-[var(--mp-muted)]">Use 0771234567 or +94771234567.</span>
    </label>
  );
}

function Field({
  label,
  name,
  placeholder,
  required,
}: {
  label: string;
  name: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      {label}
      <input
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        name={name}
        maxLength={name === "address" ? 200 : 100}
        minLength={required ? 2 : undefined}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}
