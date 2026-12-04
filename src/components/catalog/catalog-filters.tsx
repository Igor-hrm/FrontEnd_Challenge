import { useState, type FormEvent } from 'react';
import { ethToWei, isEthPrice, type CatalogSearch } from '@/api/catalog-search';
import type { NftListResponse } from '@/api/nfts';
import { Button } from '@/components/ui/button';

interface CatalogFiltersProps {
  search: CatalogSearch;
  data?: NftListResponse;
  onChange: (patch: CatalogSearch) => void;
}

const fieldClass = 'min-w-0 w-full rounded-md border border-border-soft bg-canvas p-2 text-caption-12-regular-16 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring';

function PriceFilter({ search, onChange }: Omit<CatalogFiltersProps, 'data'>) {
  const [error, setError] = useState('');

  function applyPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const minPrice = String(values.get('minPrice')).trim().replace(',', '.');
    const maxPrice = String(values.get('maxPrice')).trim().replace(',', '.');
    if ((minPrice && !isEthPrice(minPrice)) || (maxPrice && !isEthPrice(maxPrice))) {
      setError('Informe um valor decimal em ETH.');
      return;
    }
    if (minPrice && maxPrice && ethToWei(minPrice) > ethToWei(maxPrice)) {
      setError('O preço mínimo deve ser menor ou igual ao máximo.');
      return;
    }
    setError('');
    onChange({ minPrice: minPrice || undefined, maxPrice: maxPrice || undefined });
  }

  return (
    <form onSubmit={applyPrice} className="grid gap-2">
      <h3 className="text-body-14-bold-20">Faixa de preço</h3>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-caption-12-regular-16 text-copy-secondary">
          Mínimo
          <input name="minPrice" inputMode="decimal" defaultValue={search.minPrice} placeholder="0" className={fieldClass} />
        </label>
        <label className="grid gap-1 text-caption-12-regular-16 text-copy-secondary">
          Máximo
          <input name="maxPrice" inputMode="decimal" defaultValue={search.maxPrice} placeholder="ETH" className={fieldClass} />
        </label>
      </div>
      {error && <p role="alert" className="text-caption-12-regular-18 text-[#EA6B4F]">{error}</p>}
      <Button size="sm" className="justify-self-start">Aplicar</Button>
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
      <PriceFilter key={`${search.minPrice}:${search.maxPrice}`} search={search} onChange={onChange} />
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
