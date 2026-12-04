import type { CSSProperties } from 'react';
import type { Nft } from '@/api/nfts';
import { NftCard } from './nft-card';
import { NftCardSkeleton } from './nft-card-skeleton';

interface CatalogProductGridProps {
  items?: Nft[];
  skeletonCount?: number;
}

export function CatalogProductGrid({ items, skeletonCount = 0 }: CatalogProductGridProps) {
  const count = items?.length ?? skeletonCount;
  if (!count) return null;
  const mobileRowCount = Math.ceil(count / 2);

  function renderCard(index: number) {
    const nft = items?.[index];
    return (
      <li key={nft?.id ?? `skeleton-${index}`} className={index >= mobileRowCount ? 'translate-y-8 md:translate-y-0' : ''}>
        {nft ? <NftCard nft={nft} /> : <NftCardSkeleton />}
      </li>
    );
  }

  return (
    <ul
      aria-label="NFTs do catálogo"
      style={{ '--catalog-mobile-rows': `repeat(${mobileRowCount}, auto)` } as CSSProperties}
      className="grid grid-flow-col grid-cols-2 grid-rows-[var(--catalog-mobile-rows)] gap-x-4 gap-y-6 md:grid-flow-row md:grid-cols-3 md:grid-rows-none md:gap-y-7 xl:gap-x-[34px] xl:gap-y-[72px]"
    >
      {Array.from({ length: count }, (_, index) => index).map(renderCard)}
    </ul>
  );
}
