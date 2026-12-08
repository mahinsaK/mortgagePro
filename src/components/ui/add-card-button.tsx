import { Plus } from "lucide-react";
import type { ComponentProps } from "react";

/** The rounded blue card that opens an "add" form. Works as a `Dialog.Trigger asChild`. */
export function AddCardButton({ children, className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`flex w-full flex-col items-center justify-center gap-2 rounded-[2rem] bg-[#2563eb] p-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgb(37_99_235/0.28)] transition hover:bg-[#1d4ed8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] lg:p-5 ${className}`}
      type="button"
    >
      <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-white/20 lg:size-11">
        <Plus size={18} />
      </span>
      {children}
    </button>
  );
}
