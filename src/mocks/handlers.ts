import { delay, http, HttpResponse } from 'msw';
import { validateCatalogSearch } from '@/api/catalog-search';
import { filterCatalog } from './catalog';
import { nfts } from './fixtures/nfts';
import { marketplaceHandlers } from './marketplace';
import { realtimeHandlers } from './realtime';

export const handlers = [
  ...marketplaceHandlers,
  ...realtimeHandlers,
  http.get('/api/nfts', async ({ request }) => {
    await delay(900);
    const params = Object.fromEntries(new URL(request.url).searchParams);
    return HttpResponse.json(filterCatalog(validateCatalogSearch(params)));
  }),
  http.get('/api/nfts/:id', ({ params }) => {
    const nft = nfts.find((item) => item.id === params.id);
    return nft
      ? HttpResponse.json(nft)
      : HttpResponse.json({ message: 'NFT não encontrado.' }, { status: 404 });
  }),
];
