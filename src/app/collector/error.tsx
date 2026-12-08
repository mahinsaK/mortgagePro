"use client";

import { useTransition } from "react";

/** Shown when a collector screen fails, including a lost connection mid-payment. */
export default function CollectorError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const [isPending, startTransition] = useTransition();

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#eef2f6] p-4 text-[#15191f]">
      <section className="w-full max-w-md rounded-lg border border-[#d9e0e8] bg-white p-5 shadow-sm" role="alert">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-[#526174]">
          If you were collecting a payment, it may or may not have been recorded. Scan the loan again and check the
          remaining balance before collecting a second time.
        </p>
        <button
          className="mt-4 h-11 w-full rounded-md bg-[#2563eb] px-4 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70"
          disabled={isPending}
          onClick={() => startTransition(() => retry())}
          type="button"
        >
          {isPending ? "Trying again…" : "Try again"}
        </button>
      </section>
    </main>
  );
}
