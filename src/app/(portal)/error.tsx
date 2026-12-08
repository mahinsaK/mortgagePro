"use client";

import { useTransition } from "react";

export default function PortalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const [isPending, startTransition] = useTransition();

  return (
    <section className="mx-auto max-w-xl rounded-xl border border-[#fecaca] bg-white p-6 shadow-sm" role="alert">
      <h1 className="text-xl font-semibold text-[#15191f]">This page could not load</h1>
      <p className="mt-2 text-sm text-[#526174]">Check your connection, then try loading this page again.</p>
      <button
        className="mt-5 min-h-11 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-wait disabled:opacity-70"
        disabled={isPending}
        onClick={() => startTransition(() => retry())}
        type="button"
      >
        {isPending ? "Trying again…" : "Try again"}
      </button>
    </section>
  );
}
