import { http, HttpResponse } from 'msw';
import type { AccountSession, CartCoupon, CartSelection } from '@/api/marketplace';
import { ethToWei } from '@/api/catalog-search';
import { nfts } from './fixtures/nfts';

const storageKey = 'kurio:mock-marketplace:v1';
const accounts = [
  { id: 'demo-aurora', name: 'Aurora' },
  { id: 'demo-caio', name: 'Igor' },
];

interface StoredLine extends CartSelection {
  quantity: number;
}

interface MarketplaceState {
  session: AccountSession | null;
  favorites: Record<string, string[]>;
  carts: Record<string, StoredLine[]>;
  coupons: Record<string, CartCoupon>;
}

function readState(): MarketplaceState {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return { session: null, favorites: {}, carts: {}, coupons: {} };
  const state = JSON.parse(saved) as Partial<MarketplaceState>;
  const session = state.session ?? null;
  // Keep an existing local demo session valid after renaming the account.
  if (session?.account.id === 'demo-caio') session.account.name = 'Igor';
  return {
    session,
    favorites: state.favorites ?? {},
    carts: state.carts ?? {},
    coupons: state.coupons ?? {},
  };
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

const networkFeeWei = ethToWei('0.016');

function formatEth(value: bigint) {
  const scale = 10n ** 18n;
  const whole = value / scale;
  const fraction = (value % scale).toString().padStart(18, '0').replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : whole.toString();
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
  http.get('/api/cart/summary', ({ request }) => {
    const state = readState();
    const owner = cartOwner(request, state);
    if (!owner) return error('Sessão inválida.', 401);
    const lines = state.carts[owner] ?? [];
    const subtotal = lines.reduce((sum, line) => {
      const product = findEdition(line);
      return sum + (product ? ethToWei(product.edition.priceEth) * BigInt(line.quantity) : 0n);
    }, 0n);
    const coupon = state.coupons[owner] ?? null;
    const discount = coupon ? subtotal * BigInt(coupon.discountPercent) / 100n : 0n;
    const total = subtotal - discount + (lines.length ? networkFeeWei : 0n);
    return HttpResponse.json({
      subtotalEth: formatEth(subtotal),
      discountEth: formatEth(discount),
      networkFeeEth: formatEth(lines.length ? networkFeeWei : 0n),
      totalEth: formatEth(total),
      coupon,
    });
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
  http.patch('/api/cart/items', async ({ request }) => {
    const body = await request.json() as (CartSelection & { quantity?: number }) | null;
    if (typeof body?.nftId !== 'string' || typeof body.editionId !== 'string' || !Number.isSafeInteger(body.quantity) || (body.quantity ?? 0) < 1) {
      return error('Quantidade inválida.', 400);
    }
    const selection = { nftId: body.nftId, editionId: body.editionId };
    const state = readState();
    const owner = cartOwner(request, state);
    if (!owner) return error('Sessão inválida.', 401);
    const product = findEdition(selection);
    if (!product) return error('Edição não encontrada.', 404);
    if ((body.quantity ?? 0) > product.edition.availableQuantity) return error('Limite de estoque atingido.', 409);
    const line = (state.carts[owner] ?? []).find((item) => sameEdition(item, selection));
    if (!line) return error('Este NFT não está no carrinho.', 404);
    line.quantity = body.quantity!;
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
  http.post('/api/cart/coupon', async ({ request }) => {
    const body = await request.json() as { code?: unknown } | null;
    if (typeof body?.code !== 'string' || !body.code.trim()) return error('Digite um código promocional.', 400);
    const code = body.code.trim().toUpperCase();
    if (code === 'EXPIRADO' || code === 'EXPIRED') return error('Este cupom expirou.', 410);
    const discounts: Record<string, number> = { KURIO10: 10, LANCAMENTO: 5 };
    if (!discounts[code]) return error('Código promocional inválido.', 400);
    const state = readState();
    const owner = cartOwner(request, state);
    if (!owner) return error('Sessão inválida.', 401);
    if (!(state.carts[owner] ?? []).length) return error('Adicione um NFT antes de aplicar um cupom.', 409);
    const coupon = { code, discountPercent: discounts[code] };
    state.coupons[owner] = coupon;
    saveState(state);
    return HttpResponse.json(coupon);
  }),
  http.delete('/api/cart/coupon', ({ request }) => {
    const state = readState();
    const owner = cartOwner(request, state);
    if (!owner) return error('Sessão inválida.', 401);
    delete state.coupons[owner];
    saveState(state);
    return new HttpResponse(null, { status: 204 });
  }),
];
