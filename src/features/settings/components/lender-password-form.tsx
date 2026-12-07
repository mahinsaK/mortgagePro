"use client";

import { useActionState, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import {
  updateLenderPasswordFormAction,
  type UpdateLenderPasswordActionState,
} from "@/features/settings/server/lender-settings-actions";

const INITIAL_ACTION_STATE: UpdateLenderPasswordActionState = {
  status: "idle",
  message: "",
};

export function LenderPasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [clientError, setClientError] = useState("");
  const [actionState, formAction, isPending] = useActionState(
    async (
      previousState: UpdateLenderPasswordActionState,
      formData: FormData,
    ) => {
      const result = await updateLenderPasswordFormAction(
        previousState,
        formData,
      );

      if (result.status === "success") {
        formRef.current?.reset();
      }

      return result;
    },
    INITIAL_ACTION_STATE,
  );

  return (
    <form
      action={formAction}
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(event) => {
        const password = (event.currentTarget.elements.namedItem("password") as HTMLInputElement).value;
        const confirmation = (event.currentTarget.elements.namedItem("confirm_password") as HTMLInputElement).value;
        if (password !== confirmation) {
          event.preventDefault();
          setClientError("New password and confirmation do not match.");
          (event.currentTarget.elements.namedItem("confirm_password") as HTMLInputElement).focus();
          return;
        }
        setClientError("");
      }}
      ref={formRef}
    >
      {clientError ? <p className="rounded-md border border-[var(--mp-signout-text)] bg-[var(--mp-signout-hover)] px-3 py-2 text-sm text-[var(--mp-signout-text)] sm:col-span-2" role="alert">{clientError}</p> : null}
      {actionState.status !== "idle" ? (
        <p
          aria-live="polite"
          className={`rounded-md border px-3 py-2 text-sm font-medium sm:col-span-2 ${
            actionState.status === "error"
              ? "border-[var(--mp-signout-text)] bg-[var(--mp-signout-hover)] text-[var(--mp-signout-text)]"
              : "border-[var(--mp-success-text)] bg-[var(--mp-success-bg)] text-[var(--mp-success-text)]"
          }`}
        >
          {actionState.message}
        </p>
      ) : null}

      <PasswordField label="New password" name="password" />
      <PasswordField label="Confirm password" name="confirm_password" />

      <p className="text-xs text-[var(--mp-muted)] sm:col-span-2">Use at least 8 characters and enter the same password twice.</p>

      <div className="sm:col-span-2 sm:max-w-xs">
        <button
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#15191f] px-4 text-sm font-semibold text-white transition hover:bg-[#2d3745] disabled:cursor-not-allowed disabled:bg-[#9aa6b2]"
          disabled={isPending}
          type="submit"
        >
          {isPending ? (
            <>
              <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
              Updating password…
            </>
          ) : "Update password"}
        </button>
      </div>
    </form>
  );
}

function PasswordField({ label, name }: { label: string; name: string }) {
  return (
    <label className="text-sm font-medium text-[#2d3745]">
      {label}
      <input
        autoComplete="new-password"
        className="mt-2 h-10 w-full rounded-md border border-[#cfd8e3] px-3 text-base outline-none transition focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#dbeafe]"
        minLength={8}
        maxLength={128}
        name={name}
        placeholder={name === "password" ? "Enter a new password" : "Repeat the new password"}
        required
        type="password"
      />
    </label>
  );
}
