import { ListSkeleton } from "@/components/ui/section-skeletons";

/** Route placeholder shown until the page shell arrives; the heading matches the page. */
export function PortalListLoading({ title }: { title: string }) {
  return (
    <div>
      <div className="mb-4 sm:mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      </div>
      <ListSkeleton label={`Loading ${title.toLowerCase()}…`} />
    </div>
  );
}
