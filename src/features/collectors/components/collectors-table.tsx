"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Check, Copy, LoaderCircle, Pencil, Trash2, X } from "lucide-react";
import { useActionState, useState } from "react";
import {
  deleteCollectorAction,
  updateCollectorFormAction,
  type UpdateCollectorActionState,
} from "@/features/collectors/server/collector-management-actions";
import type { CollectorRow } from "@/server/services/lending-service";
import { PhoneInput } from "@/components/forms/phone-input";
import { StatusBadge } from "@/components/ui/status-badge";
import { SwipeHint, SwipeRow, swipeEditClass } from "@/components/ui/swipe-row";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { Select } from "@/components/ui/select";
import { RecordAvatar } from "@/components/ui/record-list";

const INITIAL_UPDATE_STATE: UpdateCollectorActionState = {
  status: "idle",
  message: "",
};

export function CollectorsTable({ collectors }: { collectors: CollectorRow[] }) {
  const [copiedUsername, setCopiedUsername] = useState("");
  const [copyError, setCopyError] = useState("");

  async function copyUsername(username: string) {
    try {
      await navigator.clipboard.writeText(username);
      setCopyError("");
      setCopiedUsername(username);
      window.setTimeout(() => {
        setCopiedUsername((current) => (current === username ? "" : current));
      }, 2000);
    } catch {
      setCopiedUsername("");
      setCopyError("Could not copy the username. Select and copy it manually.");
    }
  }

  return (
    <>
      <span aria-live="polite" className="sr-only">
        {copyError || (copiedUsername ? "Username copied" : "")}
      </span>
      {copyError ? <p className="m-3 rounded-md border border-[#fecaca] bg-[#fef2f2] p-3 text-sm text-[#b91c1c]" role="alert">{copyError}</p> : null}
      <div className="divide-y divide-[#eef2f6] @min-[1040px]:hidden">
        {collectors.length > 0 ? <SwipeHint>Swipe a row left, or tap ⋯, to edit.</SwipeHint> : null}
        {collectors.map((collector) => (
          <article className="record-list-mobile min-w-0 overflow-hidden" key={collector.id}>
            <SwipeRow
              actions={<EditCollectorDialog collector={collector} swipe />}
              align="start"
              label={`Actions for ${collector.name}`}
            >
              <div className="p-4">
                <div className="flex min-h-10 items-center gap-3 pr-10">
                  <RecordAvatar name={collector.name} />
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold">{collector.name}</p>
                    <p className="truncate text-xs text-[var(--mp-muted)]">{collector.areaInfo || "No area set"}</p>
                  </div>
                </div>
                <div className="mt-3 flex min-w-0 items-center gap-2">
                  <code className="min-w-0 flex-1 truncate text-sm text-[#657386]" title={collector.username}>
                    {collector.username}
                  </code>
                  <CopyUsernameButton
                    copied={copiedUsername === collector.username}
                    name={collector.name}
                    onCopy={() => copyUsername(collector.username)}
                  />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-[var(--mp-surface-muted)] p-3 @min-[600px]:grid-cols-4">
                  <MobileDetail
                    label="Contact"
                    value={collector.contactInfo || "Not set"}
                  />
                  <MobileDetail
                    label="Area"
                    value={collector.areaInfo || "Not set"}
                  />
                  <MobileDetail label="Created" value={collector.createdAt} />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#657386]">
                      Status
                    </dt>
                    <dd className="mt-1">
                      <StatusBadge status={collector.status} />
                    </dd>
                  </div>
                </dl>
              </div>
            </SwipeRow>
          </article>
        ))}
        {collectors.length === 0 ? (
          <p className="p-5 text-sm text-[#657386]">No collectors found.</p>
        ) : null}
      </div>

      <div
        aria-label="Collectors table"
        className="hidden w-full max-w-full overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563eb] @min-[1040px]:block"
        role="region"
        tabIndex={0}
      >
        <table className="w-full min-w-[1040px] table-fixed border-collapse text-left text-sm">
          <thead className="record-list-head">
            <tr>
              <th className="w-[15%] px-5 py-3 font-semibold">Name</th>
              <th className="w-[24%] px-5 py-3 font-semibold">Username</th>
              <th className="w-[15%] px-5 py-3 font-semibold">Contact</th>
              <th className="w-[11%] px-5 py-3 font-semibold">Area</th>
              <th className="w-[11%] px-5 py-3 font-semibold">Status</th>
              <th className="w-[11%] px-5 py-3 font-semibold">Created</th>
              <th className="w-[13%] px-3 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {collectors.map((collector) => (
              <tr className="record-list-row" key={collector.id}>
                <td className="px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <RecordAvatar name={collector.name} />
                    <span className="min-w-0 truncate font-semibold" title={collector.name}>{collector.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex min-w-0 items-center gap-2 text-[#657386]">
                    <code className="block min-w-0 max-w-[230px] truncate" title={collector.username}>
                      {collector.username}
                    </code>
                    <CopyUsernameButton
                      copied={copiedUsername === collector.username}
                      name={collector.name}
                      onCopy={() => copyUsername(collector.username)}
                    />
                  </div>
                </td>
                <td className="break-words px-5 py-4 text-[#657386]">
                  {collector.contactInfo || "No contact info"}
                </td>
                <td className="break-words px-5 py-4 text-[#657386]">
                  {collector.areaInfo || "No area"}
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={collector.status} />
                </td>
                <td className="px-5 py-4 text-[#657386]">
                  {collector.createdAt}
                </td>
                <td className="px-3 py-4">
                  <div className="flex justify-end">
                    <EditCollectorDialog collector={collector} />
                  </div>
                </td>
              </tr>
            ))}
            {collectors.length === 0 ? (
              <tr className="border-t border-[#eef2f6]">
                <td className="px-5 py-6 text-[#657386]" colSpan={7}>
                  No collectors found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}

function CopyUsernameButton({
  copied,
  name,
  onCopy,
}: {
  copied: boolean;
  name: string;
  onCopy: () => void;
}) {
  return (
    <button
      aria-label={`Copy username for ${name}`}
      className="inline-flex shrink-0 items-center gap-1 rounded border border-[#dfe5ec] px-1.5 py-1 text-xs font-medium text-[#2d3745] transition hover:bg-[#f8fafc]"
      onClick={onCopy}
      type="button"
    >
      {copied ? (
        <Check aria-hidden="true" size={12} />
      ) : (
        <Copy aria-hidden="true" size={12} />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/** Deleting lives inside the edit sheet, so it takes a deliberate extra step. */
function DeleteCollectorForm({ collector }: { collector: CollectorRow }) {
  return (
    <form action={deleteCollectorAction} className="border-t border-[#dfe5ec] py-4">
      <input name="collector_id" type="hidden" value={collector.id} />
      <ConfirmSubmitButton
        className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#fecaca] text-sm font-semibold text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-wait disabled:opacity-70"
        confirmLabel="Delete collector"
        confirmMessage="This removes the collector account and can't be undone."
        confirmTitle={`Delete ${collector.name}?`}
        pendingLabel="Deleting collector…"
      >
        <Trash2 aria-hidden="true" size={16} />
        Delete collector
      </ConfirmSubmitButton>
    </form>
  );
}

function MobileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#657386]">
        {label}
      </dt>
      <dd className="mt-1 truncate text-sm font-medium text-[#15191f]">
        {value}
      </dd>
    </div>
  );
}

function EditCollectorDialog({
  collector,
  swipe = false,
}: {
  collector: CollectorRow;
  swipe?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [actionState, formAction, isPending] = useActionState(
    async (
      previousState: UpdateCollectorActionState,
      formData: FormData,
    ) => {
      const result = await updateCollectorFormAction(previousState, formData);

      if (result.status === "success") {
        setIsOpen(false);
      }

      return result;
    },
    INITIAL_UPDATE_STATE,
  );

  return (
    <Dialog.Root onOpenChange={setIsOpen} open={isOpen}>
      <Dialog.Trigger asChild>
        <button
          aria-label={`Edit ${collector.name}`}
          className={swipe ? swipeEditClass : "flex size-11 items-center justify-center rounded-lg border border-[#cfd8e3] text-[#2d3745] transition hover:bg-[#f8fafc] lg:size-9"}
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
                Edit collector
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-[#657386]">
                Update collector contact and working area.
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

          <form action={formAction} className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <input name="collector_id" type="hidden" value={collector.id} />
            {actionState.status === "error" ? (
              <p
                aria-live="polite"
                className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm font-medium text-[#b91c1c] sm:col-span-2"
              >
                {actionState.message}
              </p>
            ) : null}
            <Field
              defaultValue={collector.name}
              label="Name"
              name="name"
              required
            />
            <label className="text-sm font-medium text-[#2d3745]">
              Username
              <input
                className="mt-2 h-10 w-full cursor-not-allowed rounded-md border border-[#dfe5ec] bg-[#f8fafc] px-3 text-sm text-[#657386]"
                disabled
                value={collector.username}
              />
              <span className="mt-1 block text-xs font-normal text-[#657386]">
                Usernames are permanent after creation.
              </span>
            </label>
            <label className="text-sm font-medium text-[#2d3745]">
              Phone
              <PhoneInput
                className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
                defaultValue={collector.contactInfo}
                name="phone"
                placeholder="0712345678"
              />
              <span className="mt-1 block text-xs font-normal text-[var(--mp-muted)]">Use 0712345678 or +94712345678.</span>
            </label>
            <Field defaultValue={collector.areaInfo} label="Area" name="area" />
            <Field
              defaultValue=""
              label="New password"
              minLength={8}
              name="password"
              placeholder="Leave blank to keep current"
              type="password"
            />
            <Select
              defaultValue={collector.status}
              label="Status"
              name="status"
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
            <div className="form-sheet-footer sm:col-span-2">
              <button
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#15191f] px-4 text-sm font-semibold text-white transition hover:bg-[#2d3745]"
                disabled={isPending}
                type="submit"
              >
                {isPending ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                    Updating collector…
                  </>
                ) : "Update collector"}
              </button>
            </div>
          </form>
          <DeleteCollectorForm collector={collector} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Field({
  defaultValue,
  label,
  minLength,
  name,
  placeholder,
  required,
  type = "text",
}: {
  defaultValue: string;
  label: string;
  minLength?: number;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: "password" | "text";
}) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      {label}
      <input
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        defaultValue={defaultValue}
        maxLength={type === "password" ? 128 : 100}
        minLength={minLength ?? (required ? 2 : undefined)}
        name={name}
        placeholder={placeholder ?? (name === "area" ? "Colombo North" : "Kamal Fernando")}
        required={required}
        type={type}
      />
    </label>
  );
}
