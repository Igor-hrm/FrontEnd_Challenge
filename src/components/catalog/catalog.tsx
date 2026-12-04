import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { catalogPageSize, type CatalogSearch } from '@/api/catalog-search';
import { listNfts } from '@/api/nfts';
import { Button } from '@/components/ui/button';
import { useDelayedLoading } from '@/hooks/use-delayed-loading';
import { CatalogFilters } from './catalog-filters';
import { NftCard } from './nft-card';
import { NftCardSkeleton } from './nft-card-skeleton';

const tabs = [
  { label: 'Todos os NFTs', value: undefined },
  { label: 'Novos lançamentos', value: 'new' },
  { label: 'Em alta', value: 'trending' },
] as const;

const sortOptions = [
  { label: 'Listados recentemente', value: '' },
  { label: 'Menor preço', value: 'price-asc' },
  { label: 'Maior preço', value: 'price-desc' },
  { label: 'Nome', value: 'name' },
] as const;

function CatalogSort({ search, onChange }: { search: CatalogSearch; onChange: (patch: CatalogSearch) => void }) {
  return (
    <label className="flex flex-wrap items-center gap-1 text-caption-12-regular-16 text-copy-secondary">
      Ordenar por
      <select
        value={search.sort ?? ''}
        onChange={(event) => onChange({ sort: sortOptions.find((option) => option.value === event.target.value)?.value || undefined })}
        className="min-w-0 rounded-md border border-border bg-canvas p-1.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {sortOptions.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}

export function Catalog() {
  const search = useSearch({ from: '/' });
  const navigate = useNavigate({ from: '/' });
  const filtersDialog = useRef<HTMLDialogElement>(null);
  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ['nfts', search],
    queryFn: ({ signal }) => listNfts(search, signal),
    staleTime: 0,
  });
  const page = search.page ?? 1;
  const lastPage = Math.max(1, Math.ceil((data?.total ?? 0) / catalogPageSize));

  function updateFilters(patch: CatalogSearch) {
    void navigate({ to: '/', search: (previous) => ({ ...previous, ...patch, page: undefined }), resetScroll: false });
  }

  function clearFilters() {
    void navigate({ to: '/', search: { tab: search.tab, sort: search.sort }, resetScroll: false });
  }

  const hasFilters = Boolean(search.q || search.category || search.network || search.minPrice || search.maxPrice);
  const isLoading = isPending || isFetching;
  const showLoadingSkeleton = useDelayedLoading(isLoading);

  return (
    <section id="catalogo" aria-labelledby="catalog-title" className="grid scroll-mt-6 gap-5 lg:grid-cols-[minmax(12rem,0.29fr)_1fr] xl:gap-12">
      <h2 id="catalog-title" className="sr-only">Catálogo de NFTs</h2>
      <aside aria-label="Filtros do catálogo" className="hidden lg:grid lg:content-start lg:gap-5">
        <CatalogFilters search={search} data={data} onChange={updateFilters} />
        <Link to="/nfts/$id" params={{ id: 'sage-nomad-009' }} className="block overflow-hidden rounded-md bg-surface-dark text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <p className="p-2 text-caption-12-bold text-primary">NFT em destaque</p>
          <img src="/nfts/sage.png" alt="Arte de Sage Nomad" width={250} height={250} loading="lazy" className="interactive-media-scale w-full" />
        </Link>
      </aside>

      <dialog ref={filtersDialog} id="catalog-filters" aria-labelledby="catalog-filter-title" className="m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-xl bg-surface p-4 text-foreground backdrop:bg-[#000000]/70">
        <div className="flex items-center justify-between gap-4">
          <h2 id="catalog-filter-title" className="text-body-large-16-bold-20">Filtros</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Fechar filtros" onClick={() => filtersDialog.current?.close()}>
            <X size={19} aria-hidden="true" />
          </Button>
        </div>
        <CatalogFilters search={search} data={data} onChange={updateFilters} />
        <div className="px-4 pb-4 md:hidden">
          <CatalogSort search={search} onChange={updateFilters} />
        </div>
        {hasFilters && <Button type="button" variant="outline" onClick={clearFilters}>Limpar filtros</Button>}
      </dialog>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <nav aria-label="Seções do catálogo" className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-5">
            {tabs.map((tab) => (
              <button
                key={tab.value ?? 'all'}
                type="button"
                onClick={() => updateFilters({ tab: tab.value })}
                aria-pressed={(search.tab ?? undefined) === tab.value}
                className="border-b-2 border-transparent py-2 text-caption-12-regular-16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:text-primary sm:text-body-14-medium-20"
              >
                {tab.label}
              </button>
            ))}
          </nav>
          <div className="hidden flex-wrap items-center gap-2 md:flex">
            <CatalogSort search={search} onChange={updateFilters} />
            <Button type="button" variant="outline" size="sm" className="hidden md:inline-flex lg:hidden" onClick={() => filtersDialog.current?.showModal()}>
              Filtros
            </Button>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {search.q && <p className="text-caption-13-regular-16 text-copy-secondary">Busca por “{search.q}”</p>}
            <Button type="button" variant="link" size="sm" onClick={clearFilters}>Limpar filtros</Button>
          </div>
        )}

        {isLoading && (
          <div role="status" aria-busy="true" className="mt-3 md:mt-6">
            <span className="sr-only">Carregando catálogo de NFTs</span>
            <ul className={`grid grid-cols-2 gap-4 md:grid-cols-3 xl:gap-x-8 xl:gap-y-12 ${showLoadingSkeleton ? '' : 'invisible'}`}>
              {Array.from({ length: catalogPageSize }, (_, index) => (
                <li key={index} className="even:pt-7 md:even:pt-0"><NftCardSkeleton /></li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-3 md:mt-6" aria-busy={isFetching}>
          {isError && (
            <div role="alert" className="grid justify-items-start gap-3 rounded-md bg-surface p-5">
              <p>Não foi possível carregar o catálogo.</p>
              <Button type="button" onClick={() => void refetch()}>Tentar novamente</Button>
            </div>
          )}
          {!isLoading && !isError && data && (
            data.items.length > 0
              ? <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:gap-x-8 xl:gap-y-12">
                  {data.items.map((nft) => <li key={nft.id} className="even:pt-7 md:even:pt-0"><NftCard nft={nft} /></li>)}
                </ul>
              : <div className="grid justify-items-start gap-3 rounded-md bg-surface p-5">
                  <p role="status">Nenhum NFT encontrado.</p>
                  {page > 1 && <Button type="button" onClick={() => updateFilters({})}>Voltar à primeira página</Button>}
                </div>
          )}
        </div>

        {!isLoading && !isError && lastPage > 1 && (
          <nav aria-label="Paginação do catálogo" className="mt-6 flex flex-wrap justify-end gap-2">
            {page > 1 && (
              <Button asChild variant="outline" size="icon">
                <Link to="/" search={(previous) => ({ ...previous, page: page - 1 === 1 ? undefined : page - 1 })} hash="catalogo" aria-label="Página anterior">
                  <ChevronLeft size={18} aria-hidden="true" />
                </Link>
              </Button>
            )}
            {Array.from({ length: lastPage }, (_, index) => index + 1).map((number) => (
              <Button key={number} asChild variant={number === page ? 'primary' : 'outline'} size="icon">
                <Link to="/" search={(previous) => ({ ...previous, page: number === 1 ? undefined : number })} hash="catalogo" aria-label={`Página ${number}`} aria-current={number === page ? 'page' : undefined}>
                  {number}
                </Link>
              </Button>
            ))}
            {page < lastPage && (
              <Button asChild variant="outline" size="icon">
                <Link to="/" search={(previous) => ({ ...previous, page: page + 1 })} hash="catalogo" aria-label="Próxima página">
                  <ChevronRight size={18} aria-hidden="true" />
                </Link>
              </Button>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
