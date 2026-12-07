"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRef } from "react";

/**
 * In-app replacement for `window.confirm`. Cancel has focus first, so a stray
 * Enter never confirms. It sits above other dialogs and panels.
 */
export function ConfirmDialog({
  confirmLabel,
  description,
  onConfirm,
  onOpenChange,
  open,
  title,
  tone = "danger",
}: {
  tone?: "danger" | "primary";
  confirmLabel: string;
  description: string;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: string;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/50" />
        <Dialog.Content
          className="app-modal fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[90] rounded-3xl border border-[var(--mp-border)] bg-[var(--mp-surface)] p-5 text-[var(--foreground)] shadow-2xl outline-none sm:inset-x-0 sm:bottom-auto sm:top-1/2 sm:mx-auto sm:w-[min(26rem,calc(100vw-2rem))] sm:-translate-y-1/2 sm:rounded-2xl sm:p-6"
          // Portal events still bubble through React, for example to a clickable table row.
          onClick={(event) => event.stopPropagation()}
          onCloseAutoFocus={(event) => {
            if (openerRef.current?.isConnected) {
              event.preventDefault();
              openerRef.current.focus();
            }
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            openerRef.current = document.activeElement as HTMLElement | null;
            cancelRef.current?.focus();
          }}
          role="alertdialog"
        >
          <Dialog.Title className="break-words text-lg font-semibold">{title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-[var(--mp-muted)]">
            {description}
          </Dialog.Description>
          <div className="mt-5 flex gap-2 sm:justify-end">
            <button
              className="min-h-11 flex-1 rounded-full border border-[var(--mp-border)] px-5 text-sm font-semibold sm:flex-none"
              onClick={() => onOpenChange(false)}
              ref={cancelRef}
              type="button"
            >
              Cancel
            </button>
            <button
              className={`min-h-11 flex-1 rounded-full px-5 text-sm font-semibold text-white transition sm:flex-none ${tone === "danger" ? "bg-[#b91c1c] hover:bg-[#991b1b]" : "bg-[#2563eb] hover:bg-[#1d4ed8]"}`}
              onClick={() => {
                onOpenChange(false);
                onConfirm();
              }}
              type="button"
            >
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
