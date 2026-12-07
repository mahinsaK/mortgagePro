"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import {
  deleteBorrowerAction,
  updateBorrowerAction,
} from "@/features/borrowers/server/borrower-actions";
import { PhoneInput } from "@/components/forms/phone-input";
import { announceNavigationStart } from "@/components/ui/navigation-progress";
import { PendingSubmitButton } from "@/components/ui/pending-submit-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { SwipeHint, SwipeRow, swipeDeleteClass, swipeEditClass } from "@/components/ui/swipe-row";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";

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
export function BorrowersTable({ borrowers }: { borrowers: BorrowerRow[] }) {
  const router = useRouter();

  function openBorrowerProfile(borrowerId: string) {
    announceNavigationStart();
    router.push(`/borrowers/${borrowerId}`);
  }

  return (
    <>
      <div className="divide-y divide-[#eef2f6] lg:hidden">
        {borrowers.length > 0 ? <SwipeHint>Swipe a row left, or tap ⋯, to edit or delete.</SwipeHint> : null}
        {borrowers.map((borrower) => (
          <BorrowerCard
            borrower={borrower}
            key={borrower.id}
            onOpen={() => openBorrowerProfile(borrower.id)}
          />
        ))}
        {borrowers.length === 0 ? (
          <p className="p-5 text-sm text-[#657386]">No borrowers found.</p>
        ) : null}
      </div>

      <div className="hidden overflow-x-auto lg:block">
      <table className="w-full min-w-[860px] border-collapse text-left text-sm">
      <thead className="bg-[#f8fafc] text-[#657386]">
        <tr>
          <th className="px-5 py-3 font-semibold">Name</th>
          <th className="px-5 py-3 font-semibold">Business</th>
          <th className="px-5 py-3 font-semibold">Contact</th>
          <th className="px-5 py-3 font-semibold">Status</th>
          <th className="px-5 py-3 font-semibold">Created</th>
          <th className="px-5 py-3 font-semibold">Actions</th>
        </tr>
      </thead>
      <tbody>
        {borrowers.map((borrower) => (
          <tr
            className="cursor-pointer border-t border-[#eef2f6] transition hover:bg-[#f8fafc] focus:bg-[#f8fafc] focus:outline-none"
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
            <td className="px-5 py-4 font-semibold text-[#15191f]">
              {borrower.name}
            </td>
            <td className="px-5 py-4 text-[#657386]">
              {borrower.businessName}
            </td>
            <td className="px-5 py-4 text-[#657386]">
              {borrower.contactInfo}
            </td>
            <td className="px-5 py-4">
              <StatusBadge status={borrower.status} />
            </td>
            <td className="px-5 py-4 text-[#657386]">{borrower.createdAt}</td>
            <td className="px-5 py-4" onClick={(event) => event.stopPropagation()}>
              <BorrowerActions borrower={borrower} />
            </td>
          </tr>
        ))}
        {borrowers.length === 0 ? (
          <tr className="border-t border-[#eef2f6]">
            <td className="px-5 py-6 text-[#657386]" colSpan={6}>
              No borrowers found.
            </td>
          </tr>
        ) : null}
      </tbody>
      </table>
      </div>
    </>
  );
}

/** Phone row: edit stays visible and delete sits behind a left swipe. */
function BorrowerCard({
  borrower,
  onOpen,
}: {
  borrower: BorrowerRow;
  onOpen: () => void;
}) {
  const [deleteState, deleteAction] = useDeleteBorrower();

  return (
    <article>
      <SwipeRow
        actions={
          <>
            <EditBorrowerDialog borrower={borrower} swipe />
            <DeleteBorrowerForm action={deleteAction} borrower={borrower} swipe />
          </>
        }
        label={`Actions for ${borrower.name}`}
      >
        <div className="flex items-center gap-2 py-3 pl-3 pr-1">
          <span
            aria-hidden="true"
            className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-[var(--mp-info-bg)] text-sm font-semibold uppercase text-[var(--mp-info-text)] min-[360px]:flex"
          >
            {borrower.name.trim().charAt(0)}
          </span>
          <button
            className="min-w-0 flex-1 rounded-md px-1 py-1 text-left active:bg-[#f8fafc]"
            onClick={onOpen}
            type="button"
          >
            <p className="truncate text-[15px] font-semibold text-[#15191f]">{borrower.name}</p>
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <StatusBadge status={borrower.status} />
              {borrower.businessName ? <p className="truncate text-sm text-[#657386]">{borrower.businessName}</p> : null}
            </div>
          </button>
        </div>
      </SwipeRow>
      {deleteState.error ? (
        <p className="status-warning-text px-3 pb-3 text-xs" role="alert">
          {deleteState.error}
        </p>
      ) : null}
    </article>
  );
}

function BorrowerActions({ borrower }: { borrower: BorrowerRow }) {
  const [deleteState, deleteAction] = useDeleteBorrower();

  return (
    <div className="flex shrink-0 flex-col items-start gap-1.5">
      <div className="flex items-center gap-2">
        <EditBorrowerDialog borrower={borrower} />
        <DeleteBorrowerForm action={deleteAction} borrower={borrower} />
      </div>
      {deleteState.error ? (
        <p className="status-warning-text max-w-56 text-xs" role="alert">
          {deleteState.error}
        </p>
      ) : null}
    </div>
  );
}

function useDeleteBorrower() {
  return useActionState(deleteBorrowerAction, { error: "" });
}

function DeleteBorrowerForm({
  action,
  borrower,
  swipe = false,
}: {
  action: (formData: FormData) => void;
  borrower: BorrowerRow;
  swipe?: boolean;
}) {
  return (
    <form
      action={action}
    >
      <input name="borrower_id" type="hidden" value={borrower.id} />
      <ConfirmSubmitButton
        confirmLabel="Delete borrower"
        confirmMessage="This removes the borrower profile and can't be undone."
        confirmTitle={`Delete ${borrower.name}?`}
        aria-label={`Delete ${borrower.name}`}
        className={swipe ? swipeDeleteClass : "flex size-11 items-center justify-center rounded-full border border-[#fecaca] text-[#b91c1c] transition hover:bg-[#fef2f2] lg:size-9"}
        pendingLabel={null}
      >
        <Trash2 aria-hidden="true" size={16} />
        {swipe ? "Delete" : null}
      </ConfirmSubmitButton>
    </form>
  );
}

function EditBorrowerDialog({
  borrower,
  swipe = false,
}: {
  borrower: BorrowerRow;
  swipe?: boolean;
}) {
  return (
    <Dialog.Root>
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
              <Dialog.Description className="mt-1 text-sm text-[#657386]">
                Updating name or contact also refreshes loan search.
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

          <form action={updateBorrowerAction} className="grid gap-3 sm:grid-cols-2 sm:gap-4">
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
            <label className="text-sm font-medium text-[#2d3745]">
              Status
              <select
                className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] bg-white px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
                defaultValue={borrower.status}
                name="status"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <div className="form-sheet-footer sm:col-span-2">
              <PendingSubmitButton
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#15191f] px-4 text-sm font-semibold text-white transition hover:bg-[#2d3745] disabled:cursor-wait disabled:opacity-70"
                pendingLabel="Updating borrower…"
              >
                Update borrower
              </PendingSubmitButton>
            </div>
          </form>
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
      />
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
        name={name}
        required={required}
      />
    </label>
  );
}
