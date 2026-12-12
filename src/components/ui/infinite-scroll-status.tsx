"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useRef } from "react";

/** Loads the next page near the viewport and reports pagination progress. */
export function InfiniteScrollStatus({
  hasMore,
  isLoading,
  itemCount,
  loadMore,
  noMoreLabel,
  paused = false,
}: {
  hasMore: boolean;
  isLoading: boolean;
  itemCount: number;
  loadMore: () => void;
  noMoreLabel: string;
  /** Set after a failed request, so scrolling does not retry on its own. */
  paused?: boolean;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasMore || isLoading || paused) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoading, loadMore, paused]);

  return (
    <div
      className={`flex items-center justify-center px-4 text-[#657386] ${
        isLoading
          ? "border-t border-[#eef2f6] py-4 text-sm"
          : !hasMore && itemCount > 0
            ? "border-t border-[#eef2f6] py-2 text-xs"
            : "min-h-px"
      }`}
      ref={sentinelRef}
    >
      {isLoading ? (
        <p className="flex items-center gap-2" role="status">
          <LoaderCircle
            aria-hidden="true"
            className="animate-spin text-[#2563eb]"
            size={17}
          />
          Loading more…
        </p>
      ) : !hasMore && itemCount > 0 ? (
        <p>{noMoreLabel}</p>
      ) : null}
    </div>
  );
}
