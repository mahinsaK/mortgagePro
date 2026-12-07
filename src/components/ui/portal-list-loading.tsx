import { ListSkeleton } from "@/components/ui/section-skeletons";

/** Route placeholder shown until the page shell arrives; headings match the page. */
export function PortalListLoading({ eyebrow, listTitle, title }: { eyebrow: string; listTitle: string; title: string }) {
  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <p className="hidden text-sm font-medium text-[var(--mp-muted)] sm:block">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:mt-2 sm:text-3xl">{title}</h1>
      </div>
      <ListSkeleton label={`Loading ${title.toLowerCase()}…`} title={listTitle} />
    </div>
  );
}
