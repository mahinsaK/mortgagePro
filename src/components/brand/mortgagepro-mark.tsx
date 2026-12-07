import type { SVGProps } from "react";

/** Compact version of the approved ribbon M, shared by public and portal UI. */
export function MortgageProMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" {...props}>
      <path d="M5 51V17c0-6 7-9 12-5l15 12 15-12c5-4 12-1 12 5v34H48V31L32 43 16 31v20H5Z" fill="currentColor" />
      <path d="m20 40 12 9 12-9v12L32 61 20 52V40Z" fill="currentColor" />
    </svg>
  );
}
