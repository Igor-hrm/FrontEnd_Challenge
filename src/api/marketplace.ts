import { api } from './client';
import type { Nft, NftEdition } from './nfts';

export interface AccountSession {
  account: { id: string; name: string };
  token: string;
}

export interface SignInCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends SignInCredentials {
  name: string;
}

export interface CollectorProfile {
  displayName: string;
  username: string;
  email: string;
  ensName: string;
  ensSuffix: 'eth';
  walletNickname: string;
  avatarDataUrl: string | null;
}

export interface CollectorWallet {
  id: string;
  displayName: string;
  alias: string;
  network: string;
  profileName: string;
  address: string;
  secondaryAddress: string;
  walletType: string;
  referralCode: string;
  email: string;
  ensName: string;
  ensSuffix: 'eth';
}

export interface WalletCollection {
  primary: CollectorWallet;
  secondary: CollectorWallet[];
  secondaryUsesPrimary: boolean;
}

export interface ProfilePasswordChange {
  currentPassword: string;
  newPassword: string;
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

export interface CartCoupon {
  code: string;
  discountPercent: number;
}

export interface CartSummary {
  subtotalEth: string;
  discountEth: string;
  networkFeeEth: string;
  totalEth: string;
  coupon: CartCoupon | null;
}

export interface CartOffer {
  nft: Nft;
  edition: NftEdition;
  quantity: number;
  discountPercent: number;
  originalPriceEth: string;
  offeredPriceEth: string;
}

export interface CollectorActivity {
  id: string;
  action: 'cart' | 'favorite';
  nft: Nft;
  edition?: NftEdition;
  createdAt: string;
}

function authorize(token?: string) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function readSession(signal?: AbortSignal) {
  const { data } = await api.get<AccountSession | null>('/session', { signal });
  return data;
}

export async function signIn(credentials: SignInCredentials | string) {
  const body = typeof credentials === 'string' ? { accountId: credentials } : credentials;
  const { data } = await api.post<AccountSession>('/session', body);
  return data;
}

export async function registerAccount(credentials: RegisterCredentials) {
  const { data } = await api.post<AccountSession>('/accounts', credentials);
  return data;
}

export async function readProfile(token: string, signal?: AbortSignal) {
  const { data } = await api.get<CollectorProfile>('/profile', { headers: authorize(token), signal });
  return data;
}

export async function updateProfile(token: string, profile: CollectorProfile) {
  const { data } = await api.put<CollectorProfile>('/profile', profile, { headers: authorize(token) });
  return data;
}

export async function readWallets(token: string, signal?: AbortSignal) {
  const { data } = await api.get<WalletCollection>('/wallets', { headers: authorize(token), signal });
  return data;
}

export async function updateWallets(token: string, wallets: WalletCollection) {
  const { data } = await api.put<WalletCollection>('/wallets', wallets, { headers: authorize(token) });
  return data;
}

export async function changeProfilePassword(token: string, input: ProfilePasswordChange) {
  await api.patch('/profile/password', input, { headers: authorize(token) });
}

export async function readCartOffers(token: string, signal?: AbortSignal) {
  const { data } = await api.get<CartOffer[]>('/offers', { headers: authorize(token), signal });
  return data;
}

export async function signOut(token: string) {
  await api.delete('/session', { headers: authorize(token) });
}

export async function readFavorites(token: string, signal?: AbortSignal) {
  const { data } = await api.get<Nft[]>('/favorites', { headers: authorize(token), signal });
  return data;
}

export async function readCollectorActivity(token: string, signal?: AbortSignal) {
  const { data } = await api.get<CollectorActivity[]>('/activity', { headers: authorize(token), signal });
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

export async function updateCartQuantity(selection: CartSelection & { quantity: number }, token?: string) {
  await api.patch('/cart/items', selection, { headers: authorize(token) });
}

export async function readCartSummary(signal?: AbortSignal, token?: string) {
  const { data } = await api.get<CartSummary>('/cart/summary', { headers: authorize(token), signal });
  return data;
}

export async function applyCartCoupon(code: string, token?: string) {
  const { data } = await api.post<CartCoupon>('/cart/coupon', { code }, { headers: authorize(token) });
  return data;
}

export async function removeCartCoupon(token?: string) {
  await api.delete('/cart/coupon', { headers: authorize(token) });
}
