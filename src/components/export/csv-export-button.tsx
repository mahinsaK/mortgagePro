"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Download } from "lucide-react";
import { DatePicker } from "@/components/forms/date-picker";

type ExportOption = {
  label: string;
  path: string;
};

/** Asks for a date range, then downloads the matching server export. */
export function DateRangeCsvExport({
  exportPath,
  exportOptions,
  labelled = false,
}: {
  exportPath?: string;
  exportOptions?: ExportOption[];
  labelled?: boolean;
}) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const options = exportOptions ?? (
    exportPath ? [{ label: "Export CSV", path: exportPath }] : []
  );

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          aria-label="Export CSV"
          className={labelled
            ? "flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#cfd8e3] px-3 text-sm font-semibold text-[#2d3745] transition hover:bg-[#f8fafc]"
            : "flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--mp-action)] text-white shadow-sm transition hover:bg-[var(--mp-action-hover)] md:size-9"}
          title="Export CSV"
          type="button"
        >
          <Download aria-hidden="true" size={16} />
          <span className={labelled ? "sr-only sm:not-sr-only" : "sr-only"}>Export CSV</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Export CSV"
          align="end"
          className="z-50 w-[min(20rem,calc(100vw-2rem))] rounded-lg border border-[#dfe5ec] bg-white p-4 text-[#15191f] shadow-xl"
          sideOffset={10}
        >
          <h2 className="mb-3 text-base font-semibold">Export CSV</h2>
          <div className="grid gap-3">
            <DatePicker
              label="Start date"
              max={endDate || undefined}
              name="export_start_date"
              onChange={setStartDate}
              value={startDate}
            />
            <DatePicker
              label="End date"
              min={startDate || undefined}
              name="export_end_date"
              onChange={setEndDate}
              value={endDate}
            />
            <div className="grid gap-2">
              {options.map((option) => (
                <button
                  className="h-10 rounded-md bg-[var(--mp-action)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--mp-action-hover)] disabled:cursor-not-allowed disabled:bg-[#9aa6b2]"
                  disabled={!startDate || !endDate}
                  key={option.path}
                  onClick={() => {
                    const params = new URLSearchParams({ start: startDate, end: endDate });
                    // A file download from an API route, not a page navigation.
                    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                    window.location.assign(`${option.path}?${params}`);
                  }}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <Popover.Arrow className="fill-white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
