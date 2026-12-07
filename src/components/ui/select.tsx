"use client";

import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useId, useRef, useState } from "react";

export type SelectOption = { value: string; label: string; disabled?: boolean };

// Radix does not allow an empty item value, but forms here use "" for "none".
const EMPTY = "__empty__";

/**
 * The app's dropdown, used instead of `<select>` so the open list is styled the
 * same everywhere. With `name` it submits with the surrounding form.
 */
export function Select({
  className = "",
  defaultValue,
  disabled,
  label,
  name,
  onValueChange,
  options,
  tone = "default",
  value,
}: {
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  label: string;
  name?: string;
  onValueChange?: (value: string, form: HTMLFormElement | null) => void;
  options: SelectOption[];
  /** "inverse" is for dark panels such as the loan calculator. */
  tone?: "default" | "inverse";
  value?: string;
}) {
  const labelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value ?? inner;

  function change(next: string) {
    const chosen = next === EMPTY ? "" : next;
    // Written at once so a form submitted from the callback reads the new value.
    if (inputRef.current) inputRef.current.value = chosen;
    setInner(chosen);
    onValueChange?.(chosen, inputRef.current?.form ?? null);
  }

  return (
    <div className={`min-w-0 ${className}`}>
      <span
        className={tone === "inverse" ? "text-xs font-semibold text-[#d7e0ee]" : "text-sm font-medium text-[#2d3745]"}
        id={labelId}
      >
        {label}
      </span>
      {name ? <input disabled={disabled} name={name} readOnly ref={inputRef} type="hidden" value={current} /> : null}
      <RadixSelect.Root disabled={disabled} onValueChange={change} value={current || EMPTY}>
        <RadixSelect.Trigger
          aria-labelledby={labelId}
          className={`mt-2 flex h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left text-sm font-normal outline-none transition focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
            tone === "inverse"
              ? "border-white/15 bg-white/10 text-white focus-visible:ring-[#93c5fd]"
              : "border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] hover:bg-[var(--mp-surface-muted)] focus-visible:ring-[var(--mp-primary)] data-[state=open]:border-[var(--mp-primary)]"
          }`}
        >
          <span className="truncate">
            <RadixSelect.Value />
          </span>
          <RadixSelect.Icon asChild>
            <ChevronDown aria-hidden="true" className="shrink-0 opacity-60" size={16} />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          {/* Opens below the field (or above it when there is no room), never over it. */}
          <RadixSelect.Content
            className="z-[75] max-h-[min(18rem,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] min-w-40 overflow-hidden rounded-2xl border border-[var(--mp-border)] bg-[var(--mp-surface)] text-[var(--foreground)] shadow-2xl"
            collisionPadding={12}
            onClick={(event) => event.stopPropagation()}
            position="popper"
            sideOffset={6}
          >
            <RadixSelect.ScrollUpButton className="flex h-7 items-center justify-center">
              <ChevronUp aria-hidden="true" size={16} />
            </RadixSelect.ScrollUpButton>
            <RadixSelect.Viewport className="p-1.5">
              {options.map((option) => (
                <RadixSelect.Item
                  className="flex min-h-11 cursor-pointer select-none items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm outline-none data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[highlighted]:bg-[var(--mp-info-bg)] data-[highlighted]:text-[var(--mp-info-text)] data-[state=checked]:font-semibold"
                  disabled={option.disabled}
                  key={option.value}
                  value={option.value || EMPTY}
                >
                  <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                  <RadixSelect.ItemIndicator>
                    <Check aria-hidden="true" size={16} />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
            <RadixSelect.ScrollDownButton className="flex h-7 items-center justify-center">
              <ChevronDown aria-hidden="true" size={16} />
            </RadixSelect.ScrollDownButton>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
    </div>
  );
}
