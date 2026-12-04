import { Skeleton } from '@/components/ui/skeleton';

export function NftCardSkeleton() {
  return (
    <div className="grid content-start" aria-hidden="true">
      <div className="flex aspect-square items-start rounded-2xl bg-surface p-1 pt-3 xl:aspect-auto xl:h-[300px] xl:items-center xl:rounded-sm xl:pt-1">
        <Skeleton className="h-full w-full rounded-[inherit]" />
      </div>
      <Skeleton className="mt-2 h-4 w-4/5 xl:mt-3" />
      <div className="mt-1 flex items-center gap-2 xl:mt-3">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}
