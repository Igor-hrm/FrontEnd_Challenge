import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listNfts, type Nft } from '@/api/nfts';
import { NftCard } from '@/components/catalog/nft-card';
import { NftCardSkeleton } from '@/components/catalog/nft-card-skeleton';
import { Button } from '@/components/ui/button';

const desktopPageSize = 5;
const mobilePageSize = 4;

export function RelatedNfts({ nft }: { nft: Nft }) {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(desktopPageSize);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; scrollLeft: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);

  const query = useQuery({
    queryKey: ['related-nfts', nft.category],
    queryFn: ({ signal }) => listNfts({ category: nft.category }, signal),
  });
  const items = query.data?.items.filter(item => item.id !== nft.id) ?? [];
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const pages = Array.from({ length: pageCount }, (_, index) => items.slice(index * pageSize, (index + 1) * pageSize));

  useEffect(() => {
    const breakpoint = window.matchMedia('(max-width: 767px)');
    const updatePageSize = () => setPageSize(breakpoint.matches ? mobilePageSize : desktopPageSize);
    updatePageSize();
    breakpoint.addEventListener('change', updatePageSize);
    return () => breakpoint.removeEventListener('change', updatePageSize);
  }, []);

  useEffect(() => {
    setPage(0);
    if (trackRef.current) trackRef.current.scrollLeft = 0;
  }, [pageSize]);

  function updatePageFromScroll() {
    const track = trackRef.current;
    if (!track) return;

    const nextPage = Math.min(pageCount - 1, Math.round(track.scrollLeft / track.clientWidth));
    setPage(current => current === nextPage ? current : nextPage);
  }

  function scrollToPage(nextPage: number) {
    const track = trackRef.current;
    if (!track) return;

    track.scrollTo({ left: nextPage * track.clientWidth, behavior: 'smooth' });
    setPage(nextPage);
  }

  function startMouseDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return;
    dragStart.current = { x: event.clientX, scrollLeft: event.currentTarget.scrollLeft, moved: false };
  }

  function moveMouseDrag(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start) return;

    const distance = event.clientX - start.x;
    if (Math.abs(distance) > 5 && !start.moved) {
      start.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (start.moved) event.currentTarget.scrollLeft = start.scrollLeft - distance;
  }

  function finishMouseDrag() {
    if (dragStart.current?.moved) {
      skipClick.current = true;
      window.setTimeout(() => { skipClick.current = false; }, 200);
    }
    dragStart.current = null;
  }

  return (
    <section className="mt-10 space-y-6 xl:mt-[72px]" aria-labelledby="related-nfts-title">
      <div className="border-b border-border-soft pb-3">
        <h2 id="related-nfts-title" className="text-[17px] font-bold leading-4 text-[#E89B55]">
          Mais desta coleção
        </h2>
      </div>

      {query.isError ? (
        <Button variant="outline" onClick={() => void query.refetch()}>
          Tentar carregar sugestões novamente
        </Button>
      ) : (
        <div
          ref={trackRef}
          role="region"
          aria-label="NFTs da coleção. Arraste para navegar entre os grupos."
          aria-roledescription="carrossel"
          className="flex select-none snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-x md:cursor-grab md:active:cursor-grabbing"
          onScroll={updatePageFromScroll}
          onPointerDown={startMouseDrag}
          onPointerMove={moveMouseDrag}
          onPointerUp={finishMouseDrag}
          onPointerCancel={finishMouseDrag}
          onDragStart={event => event.preventDefault()}
          onClickCapture={event => {
            if (skipClick.current) {
              event.preventDefault();
              event.stopPropagation();
              skipClick.current = false;
            }
          }}
        >
          {query.isPending ? (
            <div className="grid w-full shrink-0 snap-start grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
              {Array.from({ length: pageSize }, (_, index) => <NftCardSkeleton key={index} />)}
            </div>
          ) : pages.map((pageItems, index) => (
            <div key={index} className="grid w-full shrink-0 snap-start grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
              {pageItems.map(item => <NftCard key={item.id} nft={item} />)}
            </div>
          ))}
        </div>
      )}

      {query.isSuccess && !items.length && <p className="text-sm text-copy-secondary">Não há outros NFTs nesta coleção.</p>}

      {query.isSuccess && items.length > 0 && (
        <div className="flex justify-center gap-2" aria-label="Grupos de NFTs da coleção">
          {pages.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Mostrar grupo ${index + 1}`}
              aria-current={page === index ? 'page' : undefined}
              onClick={() => scrollToPage(index)}
              className="size-3 rounded-full border border-primary aria-[current=page]:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          ))}
        </div>
      )}
    </section>
  );
}
