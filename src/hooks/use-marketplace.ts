import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import {
  addToCart, applyCartCoupon, changeProfilePassword, readCart, readCartOffers, readCartSummary, readCollectorActivity,
  readFavorites, readProfile, readSession, readWallets, removeCartCoupon, removeFromCart, registerAccount,
  setFavorite, signIn, signOut, updateCartQuantity, updateProfile, updateWallets,
  type AccountSession, type CartLine, type CartSelection, type CollectorProfile,
  type ProfilePasswordChange, type SignInCredentials, type WalletCollection,
} from '@/api/marketplace';
import type { Nft } from '@/api/nfts';

const sessionKey = ['session'] as const;
const cartKey = (token?: string) => ['cart', token ?? 'guest'];
const cartSummaryKey = (token?: string) => ['cart-summary', token ?? 'guest'];
const favoritesKey = (token?: string) => ['favorites', token];
const activityKey = (token?: string) => ['activity', token];
const profileKey = (token?: string) => ['profile', token];
const walletsKey = (token?: string) => ['wallets', token];
const offersKey = (token?: string) => ['offers', token];

export function useAccount() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: ({ signal }) => readSession(signal),
    refetchOnWindowFocus: true,
  });
}

export function useAccountActions() {
  const client = useQueryClient();

  async function updateSession(next: AccountSession | null) {
    const previous = client.getQueryData<AccountSession | null>(sessionKey);
    const oldCartKey = cartKey(previous?.token);
    const oldSummaryKey = cartSummaryKey(previous?.token);
    const oldFavoritesKey = favoritesKey(previous?.token);
    const oldActivityKey = activityKey(previous?.token);
    const oldProfileKey = profileKey(previous?.token);
    const oldWalletsKey = walletsKey(previous?.token);
    const oldOffersKey = offersKey(previous?.token);
    await Promise.all([
      client.cancelQueries({ queryKey: oldCartKey, exact: true }),
      client.cancelQueries({ queryKey: oldSummaryKey, exact: true }),
      client.cancelQueries({ queryKey: oldFavoritesKey, exact: true }),
      client.cancelQueries({ queryKey: oldActivityKey, exact: true }),
      client.cancelQueries({ queryKey: oldProfileKey, exact: true }),
      client.cancelQueries({ queryKey: oldWalletsKey, exact: true }),
      client.cancelQueries({ queryKey: oldOffersKey, exact: true }),
      client.cancelQueries({ queryKey: sessionKey, exact: true }),
    ]);
    client.setQueryData(sessionKey, next);
    client.removeQueries({ queryKey: oldCartKey, exact: true });
    client.removeQueries({ queryKey: oldSummaryKey, exact: true });
    client.removeQueries({ queryKey: oldFavoritesKey, exact: true });
    client.removeQueries({ queryKey: oldActivityKey, exact: true });
    client.removeQueries({ queryKey: oldProfileKey, exact: true });
    client.removeQueries({ queryKey: oldWalletsKey, exact: true });
    client.removeQueries({ queryKey: oldOffersKey, exact: true });
  }

  const login = useMutation({
    mutationFn: (credentials: SignInCredentials | string) => signIn(credentials),
    onSuccess: updateSession,
  });
  const register = useMutation({ mutationFn: registerAccount, onSuccess: updateSession });
  const logout = useMutation({
    mutationFn: () => {
      const token = client.getQueryData<AccountSession | null>(sessionKey)?.token;
      if (!token) throw new Error('Nenhuma conta de demonstração está conectada.');
      return signOut(token);
    },
    onSuccess: () => updateSession(null),
  });
  return { login, register, logout };
}

export function useFavorites() {
  const { data: session } = useAccount();
  return useQuery({
    queryKey: favoritesKey(session?.token),
    queryFn: ({ signal }) => readFavorites(session!.token, signal),
    enabled: Boolean(session),
  });
}

export function useCollectorActivity() {
  const { data: session } = useAccount();
  return useQuery({
    queryKey: activityKey(session?.token),
    queryFn: ({ signal }) => readCollectorActivity(session!.token, signal),
    enabled: Boolean(session),
  });
}

export function useProfile() {
  const { data: session } = useAccount();
  return useQuery({
    queryKey: profileKey(session?.token),
    queryFn: ({ signal }) => readProfile(session!.token, signal),
    enabled: Boolean(session),
  });
}

export function useProfileActions() {
  const client = useQueryClient();
  const { data: session } = useAccount();
  const token = session?.token;
  const update = useMutation({
    mutationFn: (profile: CollectorProfile) => {
      if (!token) throw new Error('Entre para atualizar seu perfil.');
      return updateProfile(token, profile);
    },
    onSuccess(profile) {
      client.setQueryData(profileKey(token), profile);
      client.setQueryData<AccountSession | null>(sessionKey, (current) => current
        ? { ...current, account: { ...current.account, name: profile.displayName } }
        : current);
    },
  });
  const changePassword = useMutation({
    mutationFn: (input: ProfilePasswordChange) => {
      if (!token) throw new Error('Entre para alterar sua senha.');
      return changeProfilePassword(token, input);
    },
  });
  return { update, changePassword };
}

export function useWallets() {
  const { data: session } = useAccount();
  return useQuery({
    queryKey: walletsKey(session?.token),
    queryFn: ({ signal }) => readWallets(session!.token, signal),
    enabled: Boolean(session),
  });
}

export function useWalletActions() {
  const client = useQueryClient();
  const { data: session } = useAccount();
  const token = session?.token;
  const update = useMutation({
    mutationFn: (wallets: WalletCollection) => {
      if (!token) throw new Error('Entre para salvar suas carteiras.');
      return updateWallets(token, wallets);
    },
    onSuccess(wallets) {
      client.setQueryData(walletsKey(token), wallets);
    },
  });
  return { update };
}

export function useCartOffers() {
  const { data: session } = useAccount();
  return useQuery({
    queryKey: offersKey(session?.token),
    queryFn: ({ signal }) => readCartOffers(session!.token, signal),
    enabled: Boolean(session),
  });
}

export function useFavoriteAction() {
  const client = useQueryClient();
  const { data: session } = useAccount();
  const key = favoritesKey(session?.token);

  return useMutation({
    mutationKey: key,
    mutationFn: ({ nft, selected }: { nft: Nft; selected: boolean }) => setFavorite(session!.token, nft.id, selected),
    async onMutate({ nft, selected }) {
      await client.cancelQueries({ queryKey: key, exact: true });
      const previous = client.getQueryData<Nft[]>(key);
      if (previous) {
        const next = previous.filter((item) => item.id !== nft.id);
        client.setQueryData(key, selected ? [...next, nft] : next);
      }
      return { wasSelected: previous?.some((item) => item.id === nft.id) };
    },
    onError(_error, { nft }, context) {
      if (context?.wasSelected === undefined) return;
      client.setQueryData<Nft[]>(key, (current) => {
        if (!current) return current;
        const next = current.filter((item) => item.id !== nft.id);
        return context.wasSelected ? [...next, nft] : next;
      });
    },
    onSettled() {
      if (client.isMutating({ mutationKey: key, exact: true }) === 1) {
        return Promise.all([
          client.invalidateQueries({ queryKey: key, exact: true }),
          client.invalidateQueries({ queryKey: activityKey(session?.token), exact: true }),
        ]);
      }
    },
  });
}

export function useCart() {
  const session = useAccount();
  const token = session.data?.token;
  return useQuery({
    queryKey: cartKey(token),
    queryFn: ({ signal }) => readCart(token, signal),
    enabled: session.isSuccess,
  });
}

export function useCartSummary() {
  const session = useAccount();
  const token = session.data?.token;
  return useQuery({
    queryKey: cartSummaryKey(token),
    queryFn: ({ signal }) => readCartSummary(signal, token),
    enabled: session.isSuccess,
  });
}

export function useCartActions() {
  const client = useQueryClient();
  const { data: session } = useAccount();
  const token = session?.token;
  const updateCart = () => Promise.all([
    client.invalidateQueries({ queryKey: cartKey(token), exact: true }),
    client.invalidateQueries({ queryKey: cartSummaryKey(token), exact: true }),
    client.invalidateQueries({ queryKey: offersKey(token), exact: true }),
    client.invalidateQueries({ queryKey: activityKey(token), exact: true }),
  ]);
  const addItem = useMutation({
    mutationFn: (selection: CartSelection) => addToCart(selection, token),
    onSuccess: updateCart,
  });
  const removeItem = useMutation({
    mutationFn: (selection: CartSelection) => removeFromCart(selection, token),
    onSuccess: updateCart,
  });
  const updateQuantity = useMutation({
    mutationFn: ({ nftId, editionId, quantity }: CartSelection & { quantity: number }) =>
      updateCartQuantity({ nftId, editionId, quantity }, token),
    async onMutate(selection) {
      const key = cartKey(token);
      await client.cancelQueries({ queryKey: key, exact: true });
      const previous = client.getQueryData<CartLine[]>(key);
      client.setQueryData<CartLine[]>(key, (current) => current?.map((line) =>
        line.nft.id === selection.nftId && line.edition.id === selection.editionId
          ? { ...line, quantity: selection.quantity }
          : line,
      ));
      return { previous };
    },
    onError(_error, _selection, context) {
      if (context?.previous) client.setQueryData(cartKey(token), context.previous);
    },
    onSettled: updateCart,
  });
  const applyCoupon = useMutation({ mutationFn: (code: string) => applyCartCoupon(code, token), onSuccess: updateCart });
  const clearCoupon = useMutation({ mutationFn: () => removeCartCoupon(token), onSuccess: updateCart });
  return { addItem, removeItem, updateQuantity, applyCoupon, clearCoupon };
}

export function marketplaceErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: string }>(error)) return error.response?.data.message ?? fallback;
  return fallback;
}
