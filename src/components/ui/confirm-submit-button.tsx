"use client";

import { LoaderCircle } from "lucide-react";
import { type ButtonHTMLAttributes, type ReactNode, useRef, useState } from "react";
import { flushSync, useFormStatus } from "react-dom";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

/** A submit button that asks first. Use it inside the form it submits. */
export function ConfirmSubmitButton({
  children,
  confirmLabel,
  confirmMessage,
  confirmTitle,
  confirmTone,
  disabled,
  formAction,
  pendingLabel = "Working…",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "type"> & {
  children: ReactNode;
  confirmLabel: string;
  confirmMessage: string;
  confirmTitle: string;
  confirmTone?: "danger" | "primary";
  pendingLabel?: ReactNode;
}) {
  const status = useFormStatus();
  const showsPendingState =
    status.pending && (!formAction || status.action === formAction);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const submitterRef = useRef<HTMLButtonElement>(null);

  function submit() {
    // The real submit button exists only for this moment, so the form can never
    // be submitted past the question, for example by pressing Enter.
    flushSync(() => setSubmitting(true));
    triggerRef.current?.form?.requestSubmit(submitterRef.current);
    setSubmitting(false);
  }

  return (
    <>
      <button
        {...props}
        aria-busy={showsPendingState || undefined}
        aria-haspopup="dialog"
        disabled={disabled || status.pending}
        onClick={() => {
          // Show field errors before asking, not after.
          if (triggerRef.current?.form?.reportValidity()) setOpen(true);
        }}
        ref={triggerRef}
        type="button"
      >
        {showsPendingState ? (
          <>
            <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
            {pendingLabel}
          </>
        ) : (
          children
        )}
      </button>
      {submitting ? (
        <button formAction={formAction} hidden ref={submitterRef} type="submit" />
      ) : null}
      <ConfirmDialog
        confirmLabel={confirmLabel}
        description={confirmMessage}
        onConfirm={submit}
        onOpenChange={setOpen}
        open={open}
        title={confirmTitle}
        tone={confirmTone}
      />
    </>
  );
}
