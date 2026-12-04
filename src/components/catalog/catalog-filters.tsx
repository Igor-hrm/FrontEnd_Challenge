import { useState, type FormEvent } from 'react';
import { ethToWei, type CatalogSearch } from '@/api/catalog-search';
import type { NftListResponse } from '@/api/nfts';
import { Button } from '@/components/ui/button';

interface CatalogFiltersProps {
  search: CatalogSearch;
  data?: NftListResponse;
  onChange: (patch: CatalogSearch) => void;
}

const fallbackMinimumPriceCents = 2;
const fallbackMaximumPriceCents = 1230;

function priceToCents(price?: string, fallback = fallbackMinimumPriceCents) {
  return price ? Number(ethToWei(price) / 10_000_000_000_000_000n) : fallback;
}

function formatPrice(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',');
}

function initialPriceRange(search: CatalogSearch, minimumBound: number, maximumBound: number) {
  const minimum = Math.max(minimumBound, Math.min(priceToCents(search.minPrice, minimumBound), maximumBound - 1));
  const maximum = Math.max(minimum + 1, Math.min(priceToCents(search.maxPrice, maximumBound), maximumBound));
  return { minimum, maximum };
}

function PriceFilter({ search, data, onChange }: CatalogFiltersProps) {
  const minimumPriceCents = data ? priceToCents(data.priceRange.minimumEth) : fallbackMinimumPriceCents;
  const maximumPriceCents = data ? priceToCents(data.priceRange.maximumEth) : fallbackMaximumPriceCents;
  const [error, setError] = useState('');
  const [range, setRange] = useState(() => initialPriceRange(search, minimumPriceCents, maximumPriceCents));
  const priceSpan = maximumPriceCents - minimumPriceCents;
  const minimumPosition = ((range.minimum - minimumPriceCents) / priceSpan) * 100;
  const maximumPosition = ((range.maximum - minimumPriceCents) / priceSpan) * 100;

  function applyPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minPrice = (range.minimum / 100).toFixed(2);
    const maxPrice = (range.maximum / 100).toFixed(2);
    if (ethToWei(minPrice) > ethToWei(maxPrice)) {
      setError('O preço mínimo deve ser menor ou igual ao máximo.');
      return;
    }
    setError('');
    onChange({ minPrice: minPrice || undefined, maxPrice: maxPrice || undefined });
  }

  return (
    <form onSubmit={applyPrice} className="grid gap-3">
      <h3 className="text-body-large-18-bold-16">Faixa de preço</h3>
      <div className="grid gap-3 pl-3">
        <div className="relative h-5" role="group" aria-label="Faixa de preço em ETH">
          <div
            aria-hidden="true"
            className="absolute inset-x-[7px] top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-border-soft"
          >
            <span
              className="absolute inset-y-0 rounded-full bg-primary"
              style={{ left: `${minimumPosition}%`, right: `${100 - maximumPosition}%` }}
            />
          </div>
          <input
            type="range"
            min={minimumPriceCents}
            max={range.maximum - 1}
            step={1}
            value={range.minimum}
            aria-label="Preço mínimo em ETH"
            className="price-range-input z-10"
            onChange={(event) => {
              const minimum = Number(event.target.value);
              setRange((current) => ({ ...current, minimum: Math.min(minimum, current.maximum - 1) }));
              setError('');
            }}
          />
          <input
            type="range"
            min={range.minimum + 1}
            max={maximumPriceCents}
            step={1}
            value={range.maximum}
            aria-label="Preço máximo em ETH"
            className="price-range-input z-20"
            onChange={(event) => {
              const maximum = Number(event.target.value);
              setRange((current) => ({ ...current, maximum: Math.max(maximum, current.minimum + 1) }));
              setError('');
            }}
          />
        </div>
        <p aria-live="polite" className="text-body-15-regular-auto text-foreground">
          Preço: {formatPrice(range.minimum)} - {formatPrice(range.maximum)} ETH
        </p>
      </div>
      {error && <p role="alert" className="text-caption-12-regular-18 text-[#EA6B4F]">{error}</p>}
      <Button size="sm" className="justify-self-start px-3 py-2 text-body-14-bold-20">Aplicar</Button>
    </form>
  );
}

export function CatalogFilters({ search, data, onChange }: CatalogFiltersProps) {
  return (
    <div className="grid gap-5 rounded-md bg-surface p-4">
      <fieldset className="min-w-0">
        <legend className="mb-2 text-body-14-bold-20">Coleções</legend>
        <div className="grid gap-1">
          {data?.categories.map(({ name, count }) => (
            <label key={name} className="flex min-h-8 items-center gap-2 text-caption-12-regular-16 text-copy-secondary">
              <input type="checkbox" checked={search.category === name} className="accent-primary" onChange={(event) => onChange({ category: event.target.checked ? name : undefined })} />
              <span className="flex-1">{name}</span>
              <span aria-label={`${count} NFTs`}>{count}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <PriceFilter
        key={`${search.minPrice}:${search.maxPrice}:${data?.priceRange.minimumEth}:${data?.priceRange.maximumEth}`}
        search={search}
        data={data}
        onChange={onChange}
      />
      <fieldset className="min-w-0">
        <legend className="mb-2 text-body-14-bold-20">Rede</legend>
        <div className="grid gap-1">
          {data?.networks.map(({ name, count }) => (
            <label key={name} className="flex min-h-8 items-center gap-2 text-caption-12-regular-16 text-copy-secondary">
              <input type="checkbox" checked={search.network === name} className="accent-primary" onChange={(event) => onChange({ network: event.target.checked ? name : undefined })} />
              <span className="flex-1">{name}</span>
              <span aria-label={`${count} NFTs`}>{count}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
