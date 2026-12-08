"use client";

import { Ellipsis } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

const OPEN_EVENT = "mortgagepro-swipe-row-open";

/** Labelled buttons shown behind a row. Add a tone class for the colour. */
export const swipeActionClass =
  "flex min-h-14 w-16 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold disabled:cursor-wait disabled:opacity-60";
export const swipeEditClass = `${swipeActionClass} bg-[var(--mp-info-bg)] text-[var(--mp-info-text)]`;
export const swipeDeleteClass = `${swipeActionClass} bg-[var(--mp-signout-hover)] text-[var(--mp-signout-text)]`;

/**
 * A row whose actions sit to its right. Swiping left or pressing the "⋯" button
 * reveals them, so nothing depends on knowing the gesture. It is native scroll
 * snapping, and keyboard users reach the actions in the normal order. Opening one
 * row closes the others. While the actions show a `role="status"` message (an undo
 * countdown), the row stays open.
 */
export function SwipeRow({
  actions,
  align = "center",
  children,
  label,
}: {
  actions: React.ReactNode;
  align?: "center" | "start";
  children: React.ReactNode;
  label: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const actionsId = useId();

  function scrollRow(show: boolean) {
    const element = scroller.current;
    if (!element || (!show && element.querySelector('[role="status"]'))) return;

    element.scrollTo({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      left: show ? element.scrollWidth : 0,
    });
  }

  useEffect(() => {
    function closeWhenAnotherOpens(event: Event) {
      if ((event as CustomEvent).detail !== scroller.current) scrollRow(false);
    }

    document.addEventListener(OPEN_EVENT, closeWhenAnotherOpens);
    return () => document.removeEventListener(OPEN_EVENT, closeWhenAnotherOpens);
  }, []);

  function handleScroll() {
    const element = scroller.current;
    if (!element) return;
    const isOpen = element.scrollLeft > (element.scrollWidth - element.clientWidth) / 2;
    if (isOpen === open) return;

    setOpen(isOpen);
    if (isOpen) document.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: element }));
  }

  return (
    <div
      className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] has-[[role=status]]:overflow-x-hidden [&::-webkit-scrollbar]:hidden"
      onScroll={handleScroll}
      ref={scroller}
    >
      <div className="relative flex w-full min-w-0 shrink-0 snap-start">
        <div className="min-w-0 flex-1">{children}</div>
        <button
          aria-controls={actionsId}
          aria-expanded={open}
          aria-label={label}
          // "start" floats the button in the corner so a tall card keeps its full width.
          className={`flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--mp-muted)] active:bg-[var(--mp-surface-muted)] ${align === "start" ? "absolute right-1 top-3" : "mr-1 self-center"}`}
          onClick={() => scrollRow(!open)}
          type="button"
        >
          <Ellipsis aria-hidden="true" size={20} />
        </button>
      </div>
      <div
        className="flex shrink-0 snap-end items-center justify-center gap-2 bg-[var(--mp-surface-muted)] px-3"
        id={actionsId}
      >
        {actions}
      </div>
    </div>
  );
}

export function SwipeHint({ children }: { children: React.ReactNode }) {
  return <p className="status-muted-text px-4 py-2 text-xs">{children}</p>;
}
