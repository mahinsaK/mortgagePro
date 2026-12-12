"use client";

import { showToast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import {
  deleteBorrowerAction,
  updateBorrowerAction,
} from "@/features/borrowers/server/borrower-actions";
import { PhoneInput } from "@/components/forms/phone-input";
import { announceNavigationStart } from "@/components/ui/navigation-progress";
import { StatusBadge } from "@/components/ui/status-badge";
import { SwipeHint, SwipeRow, swipeEditClass } from "@/components/ui/swipe-row";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { Select } from "@/components/ui/select";
import { RecordAvatar } from "@/components/ui/record-list";

type BorrowerRow = {
  id: string;
  name: string;
  businessName: string;
  contactInfo: string;
  addressInfo: string;
  status: string;
  createdAt: string;
};

/** Renders compact mobile borrower rows and the full desktop table. */
export function BorrowersTable({ borrowers, filtered = false }: { borrowers: BorrowerRow[]; filtered?: boolean }) {
  const router = useRouter();

  function openBorrowerProfile(borrowerId: string) {
    announceNavigationStart();
    router.push(`/borrowers/${borrowerId}`);
  }

  return (
    <>
      <div className="divide-y divide-[#eef2f6] xl:hidden">
        {borrowers.length > 0 ? <SwipeHint>Swipe a row left, or tap ⋯, to edit.</SwipeHint> : null}
        {borrowers.map((borrower) => (
          <BorrowerCard
            borrower={borrower}
            key={borrower.id}
            onOpen={() => openBorrowerProfile(borrower.id)}
          />
        ))}
        {borrowers.length === 0 ? (
          <EmptyState
            hint={filtered ? "Check the spelling, or clear the search and filters." : "Use Add borrower, then create their loan from their profile."}
            title={filtered ? "No borrower matches" : "No borrowers yet"}
          />
        ) : null}
      </div>

      <div className="hidden overflow-x-auto xl:block">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
      <thead className="record-list-head">
        <tr>
          <th className="px-5 py-3 font-semibold">Name</th>
          <th className="px-5 py-3 font-semibold">Business</th>
          <th className="px-5 py-3 font-semibold">Status</th>
          <th className="px-5 py-3 font-semibold">Created</th>
          <th className="px-5 py-3 text-right font-semibold">Actions</th>
        </tr>
      </thead>
      <tbody>
        {borrowers.map((borrower) => (
          <tr
            className="record-list-row cursor-pointer focus:outline-none"
            key={borrower.id}
            onClick={() => openBorrowerProfile(borrower.id)}
            onKeyDown={(event) => {
              // Keys pressed on the row's own buttons must not open the profile.
              if (event.target !== event.currentTarget) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openBorrowerProfile(borrower.id);
              }
            }}
            role="link"
            tabIndex={0}
          >
            <td className="px-5 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <RecordAvatar name={borrower.name} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--foreground)]">{borrower.name}</p>
                  <p className="truncate text-xs text-[var(--mp-muted)]">{borrower.contactInfo || "No contact"}</p>
                </div>
              </div>
            </td>
            <td className="px-5 py-4 text-[#657386]">
              {borrower.businessName}
            </td>
            <td className="px-5 py-4">
              <StatusBadge status={borrower.status} />
            </td>
            <td className="px-5 py-4 text-[#657386]">{borrower.createdAt}</td>
            <td className="px-5 py-4" onClick={(event) => event.stopPropagation()}>
              <div className="flex justify-end"><EditBorrowerDialog borrower={borrower} /></div>
            </td>
          </tr>
        ))}
        {borrowers.length === 0 ? (
          <tr>
              <td colSpan={6}>
                <EmptyState
                  hint={filtered ? "Check the spelling, or clear the search and filters." : "Use Add borrower, then create their loan from their profile."}
                  title={filtered ? "No borrower matches" : "No borrowers yet"}
                />
              </td>
            </tr>
        ) : null}
      </tbody>
      </table>
      </div>
    </>
  );
}

/** Phone row: edit sits behind a left swipe; delete is inside the edit sheet. */
function BorrowerCard({
  borrower,
  onOpen,
}: {
  borrower: BorrowerRow;
  onOpen: () => void;
}) {
  return (
    <article className="record-list-mobile">
      <SwipeRow
        actions={<EditBorrowerDialog borrower={borrower} swipe />}
        label={`Actions for ${borrower.name}`}
      >
        <div className="flex items-center gap-2 py-3 pl-3 pr-1">
          <RecordAvatar name={borrower.name} />
          <button
            className="min-w-0 flex-1 rounded-md px-1 py-1 text-left active:bg-[#f8fafc]"
            onClick={onOpen}
            type="button"
          >
            <p className="truncate text-[15px] font-semibold text-[#15191f]">{borrower.name}</p>
            <p className="truncate text-xs text-[var(--mp-muted)]">{borrower.contactInfo || "No contact"}</p>
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <StatusBadge status={borrower.status} />
              {borrower.businessName ? <p className="truncate text-sm text-[#657386]">{borrower.businessName}</p> : null}
            </div>
          </button>
        </div>
      </SwipeRow>
    </article>
  );
}

/** Deleting lives inside the edit sheet, so it takes a deliberate extra step. */
function DeleteBorrowerForm({ borrower }: { borrower: BorrowerRow }) {
  const [state, action] = useActionState(deleteBorrowerAction, { error: "" });

  return (
    <form action={action} className="border-t border-[#dfe5ec] py-4">
      <input name="borrower_id" type="hidden" value={borrower.id} />
      <ConfirmSubmitButton
        className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#fecaca] text-sm font-semibold text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-wait disabled:opacity-70"
        confirmLabel="Delete borrower"
        confirmMessage="This removes the borrower profile and can't be undone."
        confirmTitle={`Delete ${borrower.name}?`}
        pendingLabel="Deleting borrower…"
      >
        <Trash2 aria-hidden="true" size={16} />
        Delete borrower
      </ConfirmSubmitButton>
      {state.error ? (
        <p className="status-warning-text mt-2 text-sm" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

export function EditBorrowerDialog({
  borrower,
  swipe = false,
}: {
  borrower: BorrowerRow;
  swipe?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root onOpenChange={setOpen} open={open}>
      <Dialog.Trigger asChild>
        <button
          aria-label={`Edit ${borrower.name}`}
          className={swipe ? swipeEditClass : "flex size-11 items-center justify-center rounded-full border border-[#cfd8e3] text-[#2d3745] transition hover:bg-[#f8fafc] lg:size-9"}
          type="button"
        >
          <Pencil aria-hidden="true" size={16} />
          {swipe ? "Edit" : null}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45" />
        <Dialog.Content className="form-sheet fixed inset-x-0 bottom-0 z-50 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-t-2xl border border-[#dfe5ec] bg-white text-[#15191f] shadow-xl sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(620px,calc(100vw-32px))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg">
          <div className="form-sheet-header flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold">
                Edit borrower
              </Dialog.Title>
              <Dialog.Description className="sr-only">
                Change this borrower&apos;s details.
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
            action={async (formData) => {
              await updateBorrowerAction(formData);
              showToast("Borrower updated.");
              setOpen(false);
            }}
            className="grid gap-3 sm:grid-cols-2 sm:gap-4"
          >
            <input name="borrower_id" type="hidden" value={borrower.id} />
            <Field
              defaultValue={borrower.name}
              label="Name"
              name="name"
              required
            />
            <Field
              defaultValue={borrower.businessName}
              label="Business"
              name="business_name"
            />
            <PhoneField
              defaultValue={borrower.contactInfo}
              name="phone"
            />
            <Field
              defaultValue={borrower.addressInfo}
              label="Address"
              name="address"
            />
            <Select
              defaultValue={borrower.status}
              label="Status"
              name="status"
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
            <div className="form-sheet-footer sm:col-span-2">
              <ConfirmSubmitButton
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-wait disabled:opacity-70"
                confirmLabel="Save changes"
                confirmMessage="The borrower's details will be replaced with what you entered."
                confirmTitle={`Update ${borrower.name}?`}
                confirmTone="primary"
                pendingLabel="Updating borrower…"
              >
                Update borrower
              </ConfirmSubmitButton>
            </div>
          </form>
          <DeleteBorrowerForm borrower={borrower} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function PhoneField({
  defaultValue,
  name,
}: {
  defaultValue: string;
  name: string;
}) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      Phone
      <PhoneInput
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        defaultValue={defaultValue}
        name={name}
        placeholder="0771234567"
      />
      <span className="mt-1 block text-xs font-normal text-[var(--mp-muted)]">Use 0771234567 or +94771234567.</span>
    </label>
  );
}

function Field({
  defaultValue,
  label,
  name,
  required,
}: {
  defaultValue: string;
  label: string;
  name: string;
  required?: boolean;
}) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      {label}
      <input
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        defaultValue={defaultValue}
        maxLength={name === "address" ? 200 : 100}
        minLength={required ? 2 : undefined}
        name={name}
        placeholder={name === "address" ? "No. 12, Peradeniya Road, Kandy" : name === "business_name" ? "Perera Hardware, Kandy" : "Nimal Perera"}
        required={required}
      />
    </label>
  );
}
