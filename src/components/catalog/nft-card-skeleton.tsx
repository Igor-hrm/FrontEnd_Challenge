import { Skeleton } from '@/components/ui/skeleton';

export function NftCardSkeleton() {
  return (
    <div className="grid content-start" aria-hidden="true">
      <div className="rounded-2xl bg-surface p-2 xl:rounded-sm xl:p-1">
        <Skeleton className="aspect-square w-full rounded-[inherit]" />
      </div>
      <Skeleton className="mt-3 h-4 w-4/5" />
      <div className="mt-2 flex items-center gap-2">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-5 w-1/3" />
      </div>
    </div>
  );
}
