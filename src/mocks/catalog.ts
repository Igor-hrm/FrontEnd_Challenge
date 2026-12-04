import { catalogPageSize, ethToWei, type CatalogSearch } from '@/api/catalog-search';
import type { CatalogFacet, Nft, NftListResponse } from '@/api/nfts';
import { nfts } from './fixtures/nfts';

function priceOf(nft: Nft) {
  return ethToWei(nft.editions[0].priceEth);
}

function normalize(text: string) {
  return text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function countFacets(key: 'category' | 'network'): CatalogFacet[] {
  const counts = new Map<string, number>();
  for (const nft of nfts) counts.set(nft[key], (counts.get(nft[key]) ?? 0) + 1);
  return Array.from(counts, ([name, count]) => ({ name, count }));
}

export function filterCatalog(search: CatalogSearch): NftListResponse {
  const term = normalize(search.q ?? '');
  const minimum = search.minPrice ? ethToWei(search.minPrice) : null;
  const maximum = search.maxPrice ? ethToWei(search.maxPrice) : null;
  const matches = nfts.filter((nft) => {
    const price = priceOf(nft);
    return (!term || normalize(`${nft.name} ${nft.collection} ${nft.category}`).includes(term))
      && (!search.category || nft.category === search.category)
      && (!search.network || nft.network === search.network)
      && (minimum === null || price >= minimum)
      && (maximum === null || price <= maximum)
      && (search.tab !== 'new' || nft.newRelease)
      && (search.tab !== 'trending' || nft.trending);
  });

  if (search.sort === 'name') matches.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  if (search.sort === 'price-asc' || search.sort === 'price-desc') {
    const direction = search.sort === 'price-asc' ? 1 : -1;
    matches.sort((a, b) => {
      const diff = priceOf(a) - priceOf(b);
      return diff === 0n ? 0 : diff > 0n ? direction : -direction;
    });
  }

  const start = ((search.page ?? 1) - 1) * catalogPageSize;
  return {
    items: matches.slice(start, start + catalogPageSize),
    total: matches.length,
    categories: countFacets('category'),
    networks: countFacets('network'),
  };
}
