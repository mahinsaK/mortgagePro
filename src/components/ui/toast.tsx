"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

const EVENT = "mortgagepro:toast";

/** Confirms a finished save without taking focus. Call only after the server succeeds. */
export function showToast(message: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

export function Toaster() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timeout = 0;
    const show = (event: Event) => {
      window.clearTimeout(timeout);
      setMessage((event as CustomEvent<string>).detail);
      timeout = window.setTimeout(() => setMessage(""), 5000);
    };
    window.addEventListener(EVENT, show);
    return () => {
      window.removeEventListener(EVENT, show);
      window.clearTimeout(timeout);
    };
  }, []);

  // The live region stays mounted so screen readers announce new text.
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-[80] flex justify-center px-4 lg:bottom-6" role="status">
      {message ? (
        <p className="flex items-center gap-2 rounded-full border border-[var(--mp-border)] bg-[var(--mp-surface)] px-4 py-3 text-sm font-semibold text-[var(--foreground)] shadow-xl">
          <CheckCircle2 aria-hidden="true" className="text-[var(--mp-success-text)]" size={18} />
          {message}
        </p>
      ) : null}
    </div>
  );
}
