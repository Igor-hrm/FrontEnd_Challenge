export interface CatalogSearch {
  q?: string;
  category?: string;
  network?: string;
  minPrice?: string;
  maxPrice?: string;
  tab?: 'new' | 'trending';
  sort?: 'price-asc' | 'price-desc' | 'name';
  page?: number;
}

export const catalogPageSize = 9;
export const catalogMaxPages = 5;

export function isEthPrice(value: unknown): value is string {
  return typeof value === 'string' && /^\d{1,12}(?:\.\d{1,18})?$/.test(value);
}

export function ethToWei(price: string) {
  const [whole, fraction = ''] = price.split('.');
  return BigInt(whole + fraction.padEnd(18, '0'));
}

export function validateCatalogSearch(input: Record<string, unknown>): CatalogSearch {
  const search: CatalogSearch = {};
  for (const key of ['q', 'category', 'network'] as const) {
    const value = input[key];
    if (typeof value === 'string' && value.trim()) search[key] = value.trim().slice(0, 100);
  }
  for (const key of ['minPrice', 'maxPrice'] as const) {
    const value = input[key];
    if (isEthPrice(value)) search[key] = value;
  }
  if (input.tab === 'new' || input.tab === 'trending') search.tab = input.tab;
  if (input.sort === 'price-asc' || input.sort === 'price-desc' || input.sort === 'name') search.sort = input.sort;
  const page = typeof input.page === 'number' || typeof input.page === 'string' ? Number(input.page) : 1;
  if (Number.isSafeInteger(page) && page > 1) search.page = Math.min(page, catalogMaxPages);
  return search;
}
