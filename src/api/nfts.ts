import { api } from './client';
import type { CatalogSearch } from './catalog-search';

export interface NftEdition {
  id: string;
  name: string;
  priceEth: string;
  compareAtPriceEth?: string;
  availableQuantity: number;
}

export interface NftUpdatedEvent {
  id: string;
  resource: 'nft';
  nftId: string;
  editionId: string;
  version: number;
  priceEth: string;
  availableQuantity: number;
}

export interface Nft {
  id: string;
  name: string;
  collection: string;
  category: string;
  network: string;
  imageUrl: string;
  newRelease?: boolean;
  trending?: boolean;
  rare?: boolean;
  editions: NftEdition[];
}

export interface CatalogFacet {
  name: string;
  count: number;
}

export interface NftListResponse {
  items: Nft[];
  total: number;
  categories: CatalogFacet[];
  networks: CatalogFacet[];
  priceRange: {
    minimumEth: string;
    maximumEth: string;
  };
}

export async function listNfts(search: CatalogSearch, signal?: AbortSignal): Promise<NftListResponse> {
  const { data } = await api.get<NftListResponse>('/nfts', { params: search, signal });
  return data;
}

export async function getNft(id: string, signal?: AbortSignal): Promise<Nft> {
  const { data } = await api.get<Nft>(`/nfts/${encodeURIComponent(id)}`, { signal });
  return data;
}
