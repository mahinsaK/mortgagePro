export function PortalListLoading({ title }: { title: string }) {
  return (
    <div aria-live="polite" role="status">
      <div className="mb-4 sm:mb-8">
        <p className="hidden text-sm font-medium text-[#657386] sm:block">Loading {title.toLowerCase()}…</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">{title}</h1>
      </div>
      <div className="portal-card overflow-hidden">
        <div className="border-b border-[#dfe5ec] px-5 py-4 text-lg font-semibold">{title}</div>
        <div aria-hidden="true" className="divide-y divide-[#eef2f6] motion-safe:animate-pulse">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="flex h-16 items-center gap-4 px-5" key={index}>
              <div className="h-3 w-1/3 rounded bg-[#e8edf3]" />
              <div className="h-3 w-1/4 rounded bg-[#eef2f6]" />
              <div className="ml-auto h-3 w-16 rounded bg-[#eef2f6]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
