import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { listNfts } from '@/api/nfts';
import { Skeleton } from '@/components/ui/skeleton';

const pageSize = 5;

export function CartRecommendations() {
  const [page, setPage] = useState(0);
  const query = useQuery({
    queryKey: ['cart-recommendations'],
    queryFn: ({ signal }) => listNfts({}, signal),
  });
  const nfts = query.data?.items ?? [];
  const pages = Array.from({ length: Math.ceil(nfts.length / pageSize) }, (_, index) =>
    nfts.slice(index * pageSize, (index + 1) * pageSize),
  );
  const visibleNfts = pages[page] ?? [];

  return (
    <section className="mt-24 hidden lg:block" aria-labelledby="cart-recommendations-title">
      <div className="mb-7 border-b border-border-soft pb-2">
        <h2 id="cart-recommendations-title" className="text-body-14-bold-16 text-primary">Colecionadores também viram</h2>
      </div>

      {query.isError ? (
        <div className="flex min-h-[270px] items-center justify-center rounded-md bg-surface text-copy-secondary">
          <button type="button" onClick={() => void query.refetch()} className="rounded-sm px-4 py-2 text-caption-13-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Não foi possível carregar sugestões. Tentar novamente
          </button>
        </div>
      ) : query.isPending ? (
        <ul aria-label="Carregando recomendações" className="grid grid-cols-5 gap-6">
          {Array.from({ length: pageSize }, (_, index) => (
            <li key={index} className="grid gap-2 rounded-sm bg-surface p-3">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-2/5" />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-5 gap-6">
          {visibleNfts.map((nft) => {
            const edition = nft.editions[0];
            return (
              <li key={nft.id} className="min-w-0 rounded-sm bg-surface p-3">
                <Link to="/mercado/nfts/$id" params={{ id: nft.id }} aria-label={`Ver detalhes de ${nft.name}`} className="group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <img src={nft.imageUrl} alt={`Arte de ${nft.name}`} width={220} height={220} loading="lazy" className="interactive-media-scale aspect-square w-full rounded-[12px] object-cover" />
                  <span className="mt-3 block truncate text-caption-12-regular-16 group-hover:text-primary">{nft.name}</span>
                  <span className="mt-1 block text-caption-12-regular-16 text-primary">{edition?.priceEth ?? '—'} ETH</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {pages.length > 1 && query.isSuccess && (
        <div className="mt-6 flex justify-center gap-2" aria-label="Páginas de recomendações">
          {pages.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Mostrar recomendações ${index + 1}`}
              aria-current={page === index ? 'page' : undefined}
              onClick={() => setPage(index)}
              className="size-3 rounded-full border border-primary aria-[current=page]:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          ))}
        </div>
      )}
    </section>
  );
}
