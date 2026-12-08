"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deletePaymentAction } from "@/features/payments/server/payment-actions";

const DELETE_WARNING =
  "Only continue if this payment was recorded by mistake. The amount will be removed from the loan's total paid, the remaining balance will increase, and this action cannot be undone.";

export function DeletePaymentButton({
  paymentId,
  onDeleted,
}: {
  paymentId: string;
  onDeleted?: () => void | Promise<void>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (secondsLeft === 0) return;
    const interval = setInterval(() => setSecondsLeft((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  function deletePayment() {
    setError("");
    setSecondsLeft(5);
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      setIsDeleting(true);
      startTransition(async () => {
        try {
          const result = await deletePaymentAction(paymentId);
          if (!result.ok) {
            setError(result.message);
            return;
          }
          router.refresh();
          await onDeleted?.();
        } catch {
          setError("Could not delete this payment. Please try again.");
        } finally {
          setIsDeleting(false);
        }
      });
    }, 5000);
  }

  function undoDelete() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setSecondsLeft(0);
  }

  return (
    <div className="flex flex-col items-end gap-1">
    {secondsLeft > 0 && !isDeleting ? (
      <div className="flex items-center gap-2 rounded-md border border-[#fcd34d] bg-[#fffbeb] px-2 py-1 text-xs text-[#92400e]" role="status">
        <span>Deleting in {secondsLeft}s. Keep this open.</span>
        <button className="min-h-9 rounded px-2 font-semibold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400e]" onClick={undoDelete} type="button">Undo</button>
      </div>
    ) : (
    <button
      aria-label="Delete payment"
      className="flex size-11 shrink-0 items-center justify-center rounded-md border border-[#fecaca] text-[#b91c1c] transition hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 md:size-9"
      disabled={isPending || isDeleting}
      onClick={() => setIsAsking(true)}
      title="Delete payment"
      type="button"
    >
      {isPending || isDeleting ? (
        <LoaderCircle aria-hidden="true" className="animate-spin" size={16} />
      ) : (
        <Trash2 aria-hidden="true" size={16} />
      )}
    </button>
    )}
    <ConfirmDialog
      confirmLabel="Delete payment"
      description={DELETE_WARNING}
      onConfirm={deletePayment}
      onOpenChange={setIsAsking}
      open={isAsking}
      title="Delete this payment permanently?"
    />
    {error ? <p className="max-w-56 text-right text-xs text-[#b91c1c]" role="alert">{error}</p> : null}
    </div>
  );
}
