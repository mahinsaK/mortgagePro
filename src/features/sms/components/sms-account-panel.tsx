"use client";

import { CheckCircle2, Clock3, LoaderCircle, Lock, ShieldAlert } from "lucide-react";
import {
  type FormEvent,
  useActionState,
  useState,
  useTransition,
} from "react";
import {
  deleteSmsSenderAction,
  requestSmsSenderAction,
  type SmsManagementActionState,
  updateAutomaticPaymentSmsAction,
} from "@/features/sms/server/sms-actions";
import type { SmsManagementData } from "@/features/sms/server/sms-management-service";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { Select } from "@/components/ui/select";

const INITIAL_STATE: SmsManagementActionState = {
  status: "idle",
  message: "",
};

export function SmsAccountPanel({
  management,
}: {
  management: SmsManagementData;
}) {
  const [state, action, isPending] = useActionState(
    requestSmsSenderAction,
    INITIAL_STATE,
  );
  const [deleteState, deleteAction, isDeleting] = useActionState(
    deleteSmsSenderAction,
    INITIAL_STATE,
  );
  const suspended = management.account?.status === "suspended";

  return (
    <section className="portal-card p-4">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#15191f]">
          Sender and automatic payments
        </h2>
      </div>
      <div className="grid gap-3 xl:grid-cols-2">
        <div className="rounded-md bg-[#f8fafc] p-3">
          <p className="text-sm font-medium text-[#657386]">SMS sender</p>
          <h3 className="mt-1 text-base font-semibold text-[#15191f]">
            {management.activeSender
              ? management.activeSender.senderId
              : "No approved sender ID"}
          </h3>
          <SenderStatus management={management} suspended={suspended} />

          {management.activeSender ? (
            <form action={deleteAction} className="mt-3 grid gap-2">
              <input
                name="sender_request_id"
                type="hidden"
                value={management.activeSender.id}
              />
              <p className="text-xs leading-5 text-[#657386]">
                Delete the approved sender before requesting a different one.
                Automatic payment SMS will be turned off.
              </p>
              {deleteState.message ? (
                <p
                  aria-live="polite"
                  className={
                    deleteState.status === "success"
                      ? "text-sm font-medium text-[#166534]"
                      : "text-sm font-medium text-[#b91c1c]"
                  }
                >
                  {deleteState.message}
                </p>
              ) : null}
              <ConfirmSubmitButton
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#fecaca] bg-white px-4 text-sm font-semibold text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:text-[#9aa6b2] sm:justify-self-start"
                confirmLabel="Delete sender ID"
                confirmMessage="SMS sending will stop until another sender is approved."
                confirmTitle="Delete this approved sender ID?"
                disabled={isDeleting}
                pendingLabel="Deleting…"
              >
                Delete sender ID
              </ConfirmSubmitButton>
            </form>
          ) : management.pendingRequest ? (
            <p className="mt-2 text-sm leading-6 text-[var(--mp-muted)]">
              An administrator needs to approve it. Sending and automatic messages unlock after that.
              {state.message ? <span className="mt-2 block font-medium" role="status">{state.message}</span> : null}
            </p>
          ) : (
            <form action={action} className="mt-3 grid gap-2">
              <label className="text-sm font-medium text-[#2d3745]">
                Request a sender ID
                <input
                  autoCapitalize="none"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#cfd8e3] bg-white px-3 text-sm outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe] disabled:bg-[#f1f5f9]"
                  disabled={isPending}
                  maxLength={11}
                  minLength={3}
                  name="sender_id"
                  pattern="[A-Za-z][A-Za-z0-9]{2,10}"
                  placeholder="MortgagePro"
                  required
                />
              </label>
              <p className="text-xs leading-4 text-[#657386]">
                3–11 letters or numbers, beginning with a letter. Administrator
                approval is required.
              </p>
              {state.message ? (
                <p
                  aria-live="polite"
                  className={
                    state.status === "success"
                      ? "text-sm font-medium text-[#166534]"
                      : "text-sm font-medium text-[#b91c1c]"
                  }
                >
                  {state.message}
                </p>
              ) : null}
              <button
                aria-busy={isPending || undefined}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-not-allowed disabled:bg-[#9aa6b2] sm:justify-self-start"
                disabled={isPending}
                type="submit"
              >
                {isPending ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
                    Submitting…
                  </>
                ) : "Request sender ID"}
              </button>
            </form>
          )}
        </div>

        <AutomaticPaymentSettings
          key={[
            management.account ? "account" : "no-account",
            ...management.templates.map((template) => template.id),
          ].join(":")}
          management={management}
        />
      </div>
    </section>
  );
}

function AutomaticPaymentSettings({
  management,
}: {
  management: SmsManagementData;
}) {
  const [enabled, setEnabled] = useState(
    management.account?.paymentSmsEnabled ?? false,
  );
  const [templateId, setTemplateId] = useState(
    management.account?.paymentSmsTemplateId ?? "",
  );
  const [state, setState] = useState(INITIAL_STATE);
  const [isPending, startTransition] = useTransition();
  const savedEnabled = management.account?.paymentSmsEnabled ?? false;
  const savedTemplateId = management.account?.paymentSmsTemplateId ?? "";
  const hasTemplates = management.templates.length > 0;
  const blockedReason = automaticSmsBlockedReason(management, templateId);
  // The switch never shows "On" while no message could actually be sent.
  const checked = !blockedReason && enabled;
  const [triedWhileBlocked, setTriedWhileBlocked] = useState(false);

  function turnOffSavedSetting() {
    const formData = new FormData();
    formData.set("template_id", savedTemplateId);
    startTransition(async () => {
      const nextState = await updateAutomaticPaymentSmsAction(
        INITIAL_STATE,
        formData,
      );
      setState(nextState);
      if (nextState.status === "success") setEnabled(false);
    });
  }

  function submitSettings(form: HTMLFormElement | null) {
    if (!form) return;
    queueMicrotask(() => form.requestSubmit());
  }

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const nextState = await updateAutomaticPaymentSmsAction(
        INITIAL_STATE,
        formData,
      );
      setState(nextState);

      if (nextState.status === "error") {
        setEnabled(savedEnabled);
        setTemplateId(savedTemplateId);
      }
    });
  }

  return (
    <form
      className="grid gap-3 rounded-md bg-[#f8fafc] p-3"
      onSubmit={saveSettings}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#15191f]">
            Automatic payment message
          </h3>
          <p className="mt-1 text-xs leading-4 text-[#657386]">
            Sends after a payment succeeds. SMS failure never reverses payment.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-3">
          <input
            aria-describedby={blockedReason ? "automatic-sms-blocked" : undefined}
            aria-disabled={blockedReason ? true : undefined}
            aria-label="Automatic payment message"
            checked={checked}
            className="peer sr-only"
            disabled={isPending}
            name="enabled"
            onChange={(event) => {
              // Stays focusable when blocked, so a try is answered with the reason.
              if (blockedReason) {
                setTriedWhileBlocked(true);
                return;
              }
              setEnabled(event.currentTarget.checked);
              submitSettings(event.currentTarget.form);
            }}
            role="switch"
            type="checkbox"
          />
          <span className="relative h-6 w-11 rounded-full bg-[#cfd8e3] transition after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[#2563eb] peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#2563eb] peer-disabled:cursor-not-allowed peer-disabled:opacity-60 peer-aria-disabled:cursor-not-allowed peer-aria-disabled:opacity-50" />
          <span className="text-sm font-semibold text-[#2d3745]">
            {checked ? "On" : "Off"}
          </span>
        </label>
      </div>

      {blockedReason ? (
        <div
          className={`flex items-start gap-2 rounded-md border border-[#fed7aa] bg-[#fff7ed] px-3 py-2 text-sm font-medium text-[#9a3412] ${triedWhileBlocked ? "ring-2 ring-[var(--mp-warning-text)]" : ""}`}
          id="automatic-sms-blocked"
          role={triedWhileBlocked ? "alert" : undefined}
        >
          <Lock aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
          <div>
            <p>{blockedReason}</p>
            {savedEnabled ? (
              <p className="mt-1 font-normal">
                It was switched on earlier. Nothing is being sent now, but it would start by itself once this is resolved.{" "}
                <button className="font-semibold underline underline-offset-2 disabled:opacity-60" disabled={isPending} onClick={turnOffSavedSetting} type="button">
                  Keep it off
                </button>
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-2">
        <Select
          disabled={!management.account || !hasTemplates || isPending}
          label="Payment template"
          name="template_id"
          onValueChange={(next, form) => {
            setTemplateId(next);
            submitSettings(form);
          }}
          options={[
            {
              value: "",
              label: hasTemplates ? "Choose a saved template" : "No saved templates available",
              disabled: checked,
            },
            ...management.templates.map((template) => ({ value: template.id, label: template.name })),
          ]}
          value={templateId}
        />
        <p className="text-xs leading-5 text-[#657386]">
          Template and switch changes save automatically.
        </p>
      </div>

      {state.message ? (
        <p
          aria-live="polite"
          className={
            state.status === "success"
              ? "text-sm font-medium text-[#166534]"
              : "text-sm font-medium text-[#b91c1c]"
          }
        >
          {state.message}
        </p>
      ) : null}
      {isPending ? (
        <p
          aria-live="polite"
          className="flex items-center gap-2 text-sm font-medium text-[#526174]"
          role="status"
        >
          <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
          Saving automatic payment settings…
        </p>
      ) : null}
    </form>
  );
}

/** Why automatic messages cannot be on, with the next step. Empty when they can. */
function automaticSmsBlockedReason(
  management: SmsManagementData,
  templateId: string,
) {
  if (management.account?.status === "suspended") {
    return "SMS is suspended for this account, so this can't be turned on.";
  }
  if (!management.activeSender) {
    if (management.pendingRequest) {
      return `You can turn this on after ${management.pendingRequest.senderId} is approved.`;
    }
    if (management.latestRejectedRequest) {
      return `${management.latestRejectedRequest.senderId} was not approved. Request another sender ID, then turn this on once it is approved.`;
    }
    return "Request a sender ID first. You can turn this on once it is approved.";
  }
  if (!management.templates.length) return "Create a message template first.";
  if (!templateId) return "Choose a payment template to turn this on.";
  return "";
}

function SenderStatus({
  management,
  suspended,
}: {
  management: SmsManagementData;
  suspended: boolean;
}) {
  if (suspended) {
    return (
      <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#b91c1c]">
        <ShieldAlert aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
        SMS sending is suspended. Saved templates and history remain available.
      </p>
    );
  }

  if (management.pendingRequest) {
    return (
      <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#9a6700]">
        <Clock3 aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
        {management.pendingRequest.senderId} is awaiting review
        {management.activeSender ? "; the approved sender remains active." : "."}
      </p>
    );
  }

  if (management.activeSender) {
    return (
      <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-[#166534]">
        <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
        Approved and ready when this account has monthly quota.
      </p>
    );
  }

  if (management.latestRejectedRequest) {
    return (
      <div className="mt-3 text-sm leading-6 text-[#b91c1c]">
        <p>{management.latestRejectedRequest.senderId} was not approved.</p>
        {management.latestRejectedRequest.rejectionReason ? (
          <p className="mt-1">{management.latestRejectedRequest.rejectionReason}</p>
        ) : null}
      </div>
    );
  }

  return (
    <p className="mt-3 text-sm leading-6 text-[#657386]">
      Sending is disabled until a sender ID is approved and a monthly quota is
      assigned.
    </p>
  );
}
