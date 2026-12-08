"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";

/**
 * Bottom sheet on phones, centred dialog on larger screens. Mount it to open it.
 * Include a `Dialog.Title` inside so the dialog has an accessible name.
 */
export function Modal({
  children,
  className = "max-w-xl",
  onClose,
  onEscapeKeyDown,
}: {
  children: React.ReactNode;
  className?: string;
  onClose: () => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
}) {
  // There is no Dialog.Trigger, so remember what to give focus back to.
  const [opener] = useState(() =>
    typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null),
  );

  return (
    <Dialog.Root onOpenChange={(open) => { if (!open) onClose(); }} open>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`app-modal fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[calc(100dvh-0.5rem)] w-full touch-pan-y overflow-y-auto overscroll-contain rounded-t-2xl bg-white text-[#15191f] shadow-xl outline-none sm:bottom-auto sm:top-1/2 sm:max-h-[calc(100dvh-3rem)] sm:w-[calc(100%-2rem)] sm:-translate-y-1/2 sm:rounded-lg ${className}`}
          onCloseAutoFocus={(event) => {
            if (opener?.isConnected) {
              event.preventDefault();
              opener.focus();
            }
          }}
          onEscapeKeyDown={onEscapeKeyDown}
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
