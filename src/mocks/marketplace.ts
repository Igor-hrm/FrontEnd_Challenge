import { http, HttpResponse } from 'msw';
import type { AccountSession, CartSelection } from '@/api/marketplace';
import { nfts } from './fixtures/nfts';

const storageKey = 'kurio:mock-marketplace:v1';
const accounts = [
  { id: 'demo-aurora', name: 'Aurora' },
  { id: 'demo-caio', name: 'Caio' },
];

interface StoredLine extends CartSelection {
  quantity: number;
}

interface MarketplaceState {
  session: AccountSession | null;
  favorites: Record<string, string[]>;
  carts: Record<string, StoredLine[]>;
}

function readState(): MarketplaceState {
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) as MarketplaceState : { session: null, favorites: {}, carts: {} };
}

function saveState(state: MarketplaceState) {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function getSession(request: Request, state: MarketplaceState) {
  return state.session && request.headers.get('Authorization') === `Bearer ${state.session.token}` ? state.session : null;
}

function error(message: string, status: number) {
  return HttpResponse.json({ message }, { status });
}

function findEdition({ nftId, editionId }: CartSelection) {
  const nft = nfts.find((item) => item.id === nftId);
  const edition = nft?.editions.find((item) => item.id === editionId);
  return nft && edition ? { nft, edition } : null;
}

function sameEdition(first: CartSelection, second: CartSelection) {
  return first.nftId === second.nftId && first.editionId === second.editionId;
}

function mergeGuestCart(state: MarketplaceState, accountId: string) {
  const cart = state.carts[accountId] ?? [];
  for (const line of state.carts.guest ?? []) {
    const previous = cart.find((item) => sameEdition(item, line));
    const available = findEdition(line)?.edition.availableQuantity ?? 0;
    const quantity = Math.min(available, (previous?.quantity ?? 0) + line.quantity);
    if (previous) previous.quantity = quantity;
    else if (quantity) cart.push({ ...line, quantity });
  }
  state.carts[accountId] = cart.filter((line) => line.quantity > 0);
  delete state.carts.guest;
}

function favorite(request: Request, nftId: string, selected: boolean) {
  const state = readState();
  const session = getSession(request, state);
  if (!session) return error('Entre para acessar os favoritos.', 401);
  if (!nfts.some((nft) => nft.id === nftId)) return error('NFT não encontrado.', 404);

  const ids = state.favorites[session.account.id] ?? [];
  state.favorites[session.account.id] = selected ? [...new Set([...ids, nftId])] : ids.filter((id) => id !== nftId);
  saveState(state);
  return new HttpResponse(null, { status: 204 });
}

function cartOwner(request: Request, state: MarketplaceState) {
  return request.headers.has('Authorization') ? getSession(request, state)?.account.id : 'guest';
}

export const marketplaceHandlers = [
  http.get('/api/session', () => HttpResponse.json(readState().session)),
  http.post('/api/session', async ({ request }) => {
    const body = await request.json() as { accountId?: unknown } | null;
    const account = accounts.find(({ id }) => id === body?.accountId);
    if (!account) return error('Conta de demonstração inválida.', 400);

    const state = readState();
    state.session = { account, token: crypto.randomUUID() };
    mergeGuestCart(state, account.id);
    saveState(state);
    return HttpResponse.json(state.session);
  }),
  http.delete('/api/session', ({ request }) => {
    const state = readState();
    if (!getSession(request, state)) return error('Sessão inválida.', 401);
    state.session = null;
    saveState(state);
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('/api/favorites', ({ request }) => {
    const state = readState();
    const session = getSession(request, state);
    if (!session) return error('Entre para acessar os favoritos.', 401);
    const ids = state.favorites[session.account.id] ?? [];
    return HttpResponse.json(nfts.filter((nft) => ids.includes(nft.id)));
  }),
  http.put('/api/favorites/:id', ({ request, params }) => favorite(request, String(params.id), true)),
  http.delete('/api/favorites/:id', ({ request, params }) => favorite(request, String(params.id), false)),
  http.get('/api/cart', ({ request }) => {
    const state = readState();
    const owner = cartOwner(request, state);
    if (!owner) return error('Sessão inválida.', 401);
    const lines = (state.carts[owner] ?? []).flatMap((item) => {
      const product = findEdition(item);
      return product ? [{ ...product, quantity: item.quantity }] : [];
    });
    return HttpResponse.json(lines);
  }),
  http.post('/api/cart/items', async ({ request }) => {
    const body = await request.json() as Partial<CartSelection> | null;
    if (typeof body?.nftId !== 'string' || typeof body.editionId !== 'string') return error('Edição inválida.', 400);
    const selection = { nftId: body.nftId, editionId: body.editionId };
    const quantity = body.quantity ?? 1;
    if (!Number.isSafeInteger(quantity) || quantity < 1) return error('Quantidade inválida.', 400);
    const state = readState();
    const owner = cartOwner(request, state);
    if (!owner) return error('Sessão inválida.', 401);
    const product = findEdition(selection);
    if (!product) return error('Edição não encontrada.', 404);

    const lines = state.carts[owner] ?? [];
    const current = lines.find((line) => sameEdition(line, selection));
    if ((current?.quantity ?? 0) + quantity > product.edition.availableQuantity) return error('Limite de estoque atingido.', 409);
    if (current) current.quantity += quantity;
    else lines.push({ ...selection, quantity });
    state.carts[owner] = lines;
    saveState(state);
    return new HttpResponse(null, { status: 204 });
  }),
  http.delete('/api/cart/items/:nftId/:editionId', ({ request, params }) => {
    const state = readState();
    const owner = cartOwner(request, state);
    if (!owner) return error('Sessão inválida.', 401);
    const selection = { nftId: String(params.nftId), editionId: String(params.editionId) };
    state.carts[owner] = (state.carts[owner] ?? []).filter((line) => !sameEdition(line, selection));
    saveState(state);
    return new HttpResponse(null, { status: 204 });
  }),
];
