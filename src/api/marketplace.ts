import { api } from './client';
import type { Nft, NftEdition } from './nfts';

export interface AccountSession {
  account: { id: string; name: string };
  token: string;
}

export interface CartLine {
  nft: Nft;
  edition: NftEdition;
  quantity: number;
}

export interface CartSelection {
  quantity?: number;
  nftId: string;
  editionId: string;
}

function authorize(token?: string) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function readSession(signal?: AbortSignal) {
  const { data } = await api.get<AccountSession | null>('/session', { signal });
  return data;
}

export async function signIn(accountId: string) {
  const { data } = await api.post<AccountSession>('/session', { accountId });
  return data;
}

export async function signOut(token: string) {
  await api.delete('/session', { headers: authorize(token) });
}

export async function readFavorites(token: string, signal?: AbortSignal) {
  const { data } = await api.get<Nft[]>('/favorites', { headers: authorize(token), signal });
  return data;
}

export async function setFavorite(token: string, nftId: string, selected: boolean) {
  const path = `/favorites/${encodeURIComponent(nftId)}`;
  const config = { headers: authorize(token) };
  if (selected) await api.put(path, null, config);
  else await api.delete(path, config);
}

export async function readCart(token?: string, signal?: AbortSignal) {
  const { data } = await api.get<CartLine[]>('/cart', { headers: authorize(token), signal });
  return data;
}

export async function addToCart(selection: CartSelection, token?: string) {
  await api.post('/cart/items', selection, { headers: authorize(token) });
}

export async function removeFromCart({ nftId, editionId }: CartSelection, token?: string) {
  await api.delete(`/cart/items/${encodeURIComponent(nftId)}/${encodeURIComponent(editionId)}`, {
    headers: authorize(token),
  });
}
