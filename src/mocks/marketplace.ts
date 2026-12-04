import { http, HttpResponse } from 'msw';
import type { AccountSession, CartCoupon, CartSelection, CollectorProfile, CollectorWallet, WalletCollection } from '@/api/marketplace';
import { ethToWei } from '@/api/catalog-search';
import { nfts } from './fixtures/nfts';

const storageKey = 'kurio:mock-marketplace:v1';
const legacyIgorAccountId = 'demo-caio';
const igorAccountId = 'demo-igor';
interface StoredAccount {
  id: string;
  name: string;
  email: string;
  passwordDigest: string;
  passwordSalt: string;
  profile: CollectorProfile;
  wallets: WalletCollection;
}

function createDefaultProfile(name: string, email: string): CollectorProfile {
  return {
    displayName: name,
    username: name.toLowerCase().replace(/[^a-z0-9_-]+/g, ''),
    email,
    ensName: '',
    ensSuffix: 'eth',
    walletNickname: '',
    avatarDataUrl: null,
  };
}

function createEmptyWallet(id: string, profileName: string, email: string): CollectorWallet {
  return {
    id,
    displayName: '',
    alias: '',
    network: '',
    profileName,
    address: '',
    secondaryAddress: '',
    walletType: '',
    referralCode: '',
    email,
    ensName: '',
    ensSuffix: 'eth',
  };
}

function createDefaultWalletCollection(name: string, email: string): WalletCollection {
  return { primary: createEmptyWallet('primary', name, email), secondary: [], secondaryUsesPrimary: false };
}

const demoAccounts: StoredAccount[] = [
  {
    id: 'demo-aurora', name: 'Aurora', email: 'aurora@kurio.test',
    passwordDigest: '1ef4189c9df0ee46218c95438c544653d73b6dcfac87fc4f5f1a0e22b0095be7',
    passwordSalt: 'aurora@kurio.test', profile: createDefaultProfile('Aurora', 'aurora@kurio.test'), wallets: createDefaultWalletCollection('Aurora', 'aurora@kurio.test'),
  },
  {
    id: igorAccountId, name: 'Igor', email: 'igor@kurio.test',
    passwordDigest: '3899c3f68ff9522bf422940af6e8fd84b5d7d8f5c9171f0d0457462c57357f12',
    passwordSalt: 'igor@kurio.test', profile: createDefaultProfile('Igor', 'igor@kurio.test'), wallets: createDefaultWalletCollection('Igor', 'igor@kurio.test'),
  },
];

interface StoredLine extends CartSelection {
  quantity: number;
}

interface StoredActivity {
  id: string;
  action: 'cart' | 'favorite';
  nftId: string;
  editionId?: string;
  createdAt: string;
}

interface MarketplaceState {
  session: AccountSession | null;
  accounts: StoredAccount[];
  favorites: Record<string, string[]>;
  carts: Record<string, StoredLine[]>;
  coupons: Record<string, CartCoupon>;
  activity: Record<string, StoredActivity[]>;
}

function readState(): MarketplaceState {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return { session: null, accounts: demoAccounts.map((account) => ({ ...account, profile: { ...account.profile }, wallets: { ...account.wallets, primary: { ...account.wallets.primary }, secondary: [...account.wallets.secondary] } })), favorites: {}, carts: {}, coupons: {}, activity: {} };
  const state = JSON.parse(saved) as Partial<MarketplaceState>;
  const session = state.session ?? null;
  const favorites = state.favorites ?? {};
  const carts = state.carts ?? {};
  const coupons = state.coupons ?? {};
  const activity = state.activity ?? {};
  let migrated = !state.activity;
  const persistedAccounts = state.accounts ?? [];
  const demoIds = new Set(demoAccounts.map((account) => account.id));
  const accounts = [
    ...demoAccounts.map((defaults) => {
      const persisted = persistedAccounts.find((account) => account.id === defaults.id);
      if (!persisted?.wallets) migrated = true;
      return {
        ...defaults,
        ...persisted,
        passwordSalt: persisted?.passwordSalt ?? defaults.passwordSalt,
        profile: { ...defaults.profile, ...persisted?.profile },
        wallets: persisted?.wallets ?? createDefaultWalletCollection(defaults.name, defaults.email),
      };
    }),
    ...persistedAccounts.filter((account) => !demoIds.has(account.id)).map((account) => {
      if (!account.passwordSalt || !account.profile || !account.wallets) migrated = true;
      return {
        ...account,
        passwordSalt: account.passwordSalt ?? account.email,
        profile: account.profile ?? createDefaultProfile(account.name, account.email),
        wallets: account.wallets ?? createDefaultWalletCollection(account.name, account.email),
      };
    }),
  ];

  if (session?.account.id === legacyIgorAccountId) {
    session.account.id = igorAccountId;
    session.account.name = 'Igor';
    migrated = true;
  }

  const oldFavorites = favorites[legacyIgorAccountId];
  if (oldFavorites) {
    favorites[igorAccountId] = [...new Set([...(favorites[igorAccountId] ?? []), ...oldFavorites])];
    delete favorites[legacyIgorAccountId];
    migrated = true;
  }

  const oldCart = carts[legacyIgorAccountId];
  if (oldCart) {
    const currentCart = carts[igorAccountId] ?? [];
    for (const line of oldCart) {
      const existingLine = currentCart.find((item) => sameEdition(item, line));
      if (!existingLine) {
        currentCart.push(line);
        continue;
      }

      const availableQuantity = findEdition(line)?.edition.availableQuantity;
      existingLine.quantity = Math.min(availableQuantity ?? Number.MAX_SAFE_INTEGER, existingLine.quantity + line.quantity);
    }
    carts[igorAccountId] = currentCart;
    delete carts[legacyIgorAccountId];
    migrated = true;
  }

  if (coupons[legacyIgorAccountId]) {
    coupons[igorAccountId] ??= coupons[legacyIgorAccountId];
    delete coupons[legacyIgorAccountId];
    migrated = true;
  }

  const oldActivity = activity[legacyIgorAccountId];
  if (oldActivity) {
    activity[igorAccountId] = [...(activity[igorAccountId] ?? []), ...oldActivity];
    delete activity[legacyIgorAccountId];
    migrated = true;
  }

  const normalizedState = {
    session,
    accounts,
    favorites,
    carts,
    coupons,
    activity,
  };

  if (migrated) saveState(normalizedState);
  return normalizedState;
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

const walletNetworks = new Set(['ethereum', 'polygon', 'base', 'arbitrum']);
const walletTypes = new Set(['metamask', 'walletconnect', 'coinbase']);
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isWalletAddress = (value: string) => /^0x[a-fA-F0-9]{40}$/.test(value);

function walletValidationError(wallet: CollectorWallet | null | undefined, primary: boolean) {
  const invalid = (message: string) => error(message, 422);
  if (!wallet || typeof wallet !== 'object') return invalid('Preencha os dados da carteira.');
  const field = (value: unknown) => typeof value === 'string' ? value.trim() : '';
  const displayName = field(wallet.displayName);
  const alias = field(wallet.alias);
  const network = field(wallet.network);
  const profileName = field(wallet.profileName);
  const address = field(wallet.address);
  const secondaryAddress = field(wallet.secondaryAddress);
  const walletType = field(wallet.walletType);
  const referralCode = field(wallet.referralCode);
  const email = field(wallet.email);
  const ensName = field(wallet.ensName);
  if (primary && (displayName.length < 2 || displayName.length > 40)) return invalid('Informe um nome de exibição entre 2 e 40 caracteres.');
  if (alias.length < 2 || alias.length > 40) return invalid('Informe um apelido de carteira entre 2 e 40 caracteres.');
  if (!walletNetworks.has(network)) return invalid('Selecione uma rede compatível.');
  if (primary && (profileName.length < 2 || profileName.length > 40)) return invalid('Informe o nome do perfil entre 2 e 40 caracteres.');
  if (!isWalletAddress(address)) return invalid('Informe um endereço de carteira Ethereum válido (0x seguido de 40 caracteres hexadecimais).');
  if (primary && secondaryAddress && !isWalletAddress(secondaryAddress) && !/^[a-z0-9-]{2,64}\.eth$/i.test(secondaryAddress)) {
    return invalid('Informe um endereço 0x ou um nome ENS válido no campo opcional.');
  }
  if (!walletTypes.has(walletType)) return invalid('Selecione um tipo de carteira compatível.');
  if (primary && !/^[a-z0-9-]{2,32}$/i.test(referralCode)) return invalid('Informe um código de indicação entre 2 e 32 letras, números ou hífens.');
  if (primary && !isEmail(email)) return invalid('Informe um e-mail válido.');
  if (primary && (ensName.length < 2 || ensName.length > 64 || !/^[a-z0-9-]+$/i.test(ensName))) {
    return invalid('Informe um nome ENS válido antes de .eth.');
  }
  return null;
}

function normalizeWallet(wallet: CollectorWallet): CollectorWallet {
  const field = (value: unknown) => typeof value === 'string' ? value.trim() : '';
  return {
    id: field(wallet.id),
    displayName: field(wallet.displayName),
    alias: field(wallet.alias),
    network: field(wallet.network),
    profileName: field(wallet.profileName),
    address: field(wallet.address),
    secondaryAddress: field(wallet.secondaryAddress),
    walletType: field(wallet.walletType),
    referralCode: field(wallet.referralCode),
    email: field(wallet.email).toLowerCase(),
    ensName: field(wallet.ensName).toLowerCase(),
    ensSuffix: 'eth',
  };
}

async function digestPassword(salt: string, password: string) {
  const encoded = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, '0')).join('');
}

function authenticatedAccount(request: Request, state: MarketplaceState) {
  const session = getSession(request, state);
  if (!session) return null;
  const account = state.accounts.find((candidate) => candidate.id === session.account.id);
  return account ? { account, session } : null;
}

function createSession(state: MarketplaceState, user: StoredAccount) {
  state.session = { account: { id: user.id, name: user.name }, token: crypto.randomUUID() };
  mergeGuestCart(state, user.id);
  mergeGuestActivity(state, user.id);
  saveState(state);
  return state.session;
}

function findEdition({ nftId, editionId }: CartSelection) {
  const nft = nfts.find((item) => item.id === nftId);
  const edition = nft?.editions.find((item) => item.id === editionId);
  return nft && edition ? { nft, edition } : null;
}

function sameEdition(first: CartSelection, second: CartSelection) {
  return first.nftId === second.nftId && first.editionId === second.editionId;
}

function addActivity(state: MarketplaceState, ownerId: string, action: StoredActivity['action'], selection: CartSelection) {
  const entries = state.activity[ownerId] ?? [];
  entries.unshift({
    id: crypto.randomUUID(),
    action,
    nftId: selection.nftId,
    editionId: selection.editionId,
    createdAt: new Date().toISOString(),
  });
  state.activity[ownerId] = entries.slice(0, 100);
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

function mergeGuestActivity(state: MarketplaceState, accountId: string) {
  const guestEntries = state.activity.guest ?? [];
  if (guestEntries.length > 0) {
    state.activity[accountId] = [...guestEntries, ...(state.activity[accountId] ?? [])].slice(0, 100);
    delete state.activity.guest;
  }
}

function favorite(request: Request, nftId: string, selected: boolean) {
  const state = readState();
  const session = getSession(request, state);
  if (!session) return error('Entre para acessar os favoritos.', 401);
  if (!nfts.some((nft) => nft.id === nftId)) return error('NFT não encontrado.', 404);

  const ids = state.favorites[session.account.id] ?? [];
  const wasSelected = ids.includes(nftId);
  state.favorites[session.account.id] = selected ? [...new Set([...ids, nftId])] : ids.filter((id) => id !== nftId);
  if (selected && !wasSelected) addActivity(state, session.account.id, 'favorite', { nftId, editionId: '' });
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
    const body = await request.json() as { accountId?: unknown; email?: unknown; password?: unknown } | null;
    const state = readState();
    const allAccounts = state.accounts;
    let account: StoredAccount | undefined;

    if (typeof body?.accountId === 'string') {
      account = allAccounts.find(({ id }) => id === body.accountId);
    } else if (typeof body?.email === 'string' && typeof body.password === 'string') {
      const email = body.email.trim().toLowerCase();
      const candidate = allAccounts.find((item) => item.email === email);
      if (candidate && await digestPassword(candidate.passwordSalt, body.password) === candidate.passwordDigest) account = candidate;
    }

    if (!account) return error('E-mail ou senha incorretos.', 401);
    return HttpResponse.json(createSession(state, account));
  }),
  http.post('/api/accounts', async ({ request }) => {
    const body = await request.json() as { name?: unknown; email?: unknown; password?: unknown } | null;
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 40) return error('Informe um nome de usuário entre 2 e 40 caracteres.', 422);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error('Informe um e-mail válido.', 422);
    if (password.length < 8) return error('A senha deve ter pelo menos 8 caracteres.', 422);

    const state = readState();
    if (state.accounts.some((account) => account.email === email)) {
      return error('Já existe uma conta com este e-mail.', 409);
    }

    const passwordSalt = crypto.randomUUID();
    const user: StoredAccount = {
      id: `account-${crypto.randomUUID()}`,
      name,
      email,
      passwordDigest: await digestPassword(passwordSalt, password),
      passwordSalt,
      profile: createDefaultProfile(name, email),
      wallets: createDefaultWalletCollection(name, email),
    };
    state.accounts.push(user);
    return HttpResponse.json(createSession(state, user), { status: 201 });
  }),
  http.delete('/api/session', ({ request }) => {
    const state = readState();
    if (!getSession(request, state)) return error('Sessão inválida.', 401);
    state.session = null;
    saveState(state);
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('/api/profile', ({ request }) => {
    const state = readState();
    const current = authenticatedAccount(request, state);
    if (!current) return error('Entre para acessar seu perfil.', 401);
    return HttpResponse.json(current.account.profile);
  }),
  http.put('/api/profile', async ({ request }) => {
    const body = await request.json() as Partial<CollectorProfile> | null;
    const state = readState();
    const current = authenticatedAccount(request, state);
    if (!current) return error('Entre para editar seu perfil.', 401);

    const displayName = typeof body?.displayName === 'string' ? body.displayName.trim() : '';
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const ensName = typeof body?.ensName === 'string' ? body.ensName.trim().toLowerCase() : '';
    const ensSuffix = body?.ensSuffix;
    const walletNickname = typeof body?.walletNickname === 'string' ? body.walletNickname.trim() : '';
    const avatarDataUrl = body?.avatarDataUrl;

    if (displayName.length < 2 || displayName.length > 40) return error('O nome de exibição deve ter de 2 a 40 caracteres.', 422);
    if (!/^[a-z0-9_-]{2,24}$/.test(username)) return error('Use de 2 a 24 caracteres no nome de usuário.', 422);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error('Informe um e-mail válido.', 422);
    if (ensName.length < 2 || ensName.length > 64 || !/^[a-z0-9-]+$/.test(ensName)) return error('Informe um nome ENS válido.', 422);
    if (ensSuffix !== 'eth') return error('O domínio ENS deve terminar em .eth.', 422);
    if (walletNickname.length < 2 || walletNickname.length > 40) return error('Informe um apelido de carteira entre 2 e 40 caracteres.', 422);
    if (avatarDataUrl !== null && (typeof avatarDataUrl !== 'string' || avatarDataUrl.length > 1_500_000 || !/^data:image\/(png|jpeg|webp);base64,/.test(avatarDataUrl))) {
      return error('Use uma imagem PNG, JPG ou WebP de até 1 MB.', 422);
    }
    if (state.accounts.some((account) => account.id !== current.account.id && account.email === email)) {
      return error('Já existe uma conta com este e-mail.', 409);
    }

    const profile: CollectorProfile = { displayName, username, email, ensName, ensSuffix: 'eth', walletNickname, avatarDataUrl };
    current.account.name = displayName;
    current.account.email = email;
    current.account.profile = profile;
    current.session.account.name = displayName;
    saveState(state);
    return HttpResponse.json(profile);
  }),
  http.patch('/api/profile/password', async ({ request }) => {
    const body = await request.json() as { currentPassword?: unknown; newPassword?: unknown } | null;
    const state = readState();
    const current = authenticatedAccount(request, state);
    if (!current) return error('Entre para alterar sua senha.', 401);

    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    if (!currentPassword || newPassword.length < 8) return error('Informe a senha atual e uma nova senha com pelo menos 8 caracteres.', 422);
    if (await digestPassword(current.account.passwordSalt, currentPassword) !== current.account.passwordDigest) {
      return error('A senha atual está incorreta.', 400);
    }

    current.account.passwordDigest = await digestPassword(current.account.passwordSalt, newPassword);
    saveState(state);
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('/api/wallets', ({ request }) => {
    const state = readState();
    const current = authenticatedAccount(request, state);
    if (!current) return error('Entre para acessar suas carteiras.', 401);
    return HttpResponse.json(current.account.wallets);
  }),
  http.put('/api/wallets', async ({ request }) => {
    const body = await request.json() as Partial<WalletCollection> | null;
    const state = readState();
    const current = authenticatedAccount(request, state);
    if (!current) return error('Entre para salvar suas carteiras.', 401);
    if (!body || !Array.isArray(body.secondary) || typeof body.secondaryUsesPrimary !== 'boolean') {
      return error('Os dados das carteiras estão incompletos.', 422);
    }
    const primaryError = walletValidationError(body.primary, true);
    if (primaryError) return primaryError;
    if (body.secondary.length > 10) return error('Você pode cadastrar até 10 carteiras secundárias.', 422);
    if (!body.secondaryUsesPrimary) {
      for (const wallet of body.secondary) {
        const walletError = walletValidationError(wallet, false);
        if (walletError) return walletError;
      }
    }

    const wallets: WalletCollection = {
      primary: normalizeWallet(body.primary!),
      secondary: body.secondary.map(normalizeWallet),
      secondaryUsesPrimary: body.secondaryUsesPrimary,
    };
    current.account.wallets = wallets;
    saveState(state);
    return HttpResponse.json(wallets);
  }),
  http.get('/api/activity', ({ request }) => {
    const state = readState();
    const current = authenticatedAccount(request, state);
    if (!current) return error('Entre para acessar sua atividade.', 401);

    const entries = (state.activity[current.account.id] ?? []).flatMap((entry) => {
      const nft = nfts.find((item) => item.id === entry.nftId);
      if (!nft) return [];
      const edition = entry.editionId ? nft.editions.find((item) => item.id === entry.editionId) : undefined;
      return [{
        id: entry.id,
        action: entry.action,
        nft,
        ...(edition ? { edition } : {}),
        createdAt: entry.createdAt,
      }];
    }).sort((first, second) => second.createdAt.localeCompare(first.createdAt));

    return HttpResponse.json(entries);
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
  http.get('/api/offers', ({ request }) => {
    const state = readState();
    const current = authenticatedAccount(request, state);
    if (!current) return error('Entre para ver suas ofertas.', 401);

    const offers = (state.carts[current.account.id] ?? []).flatMap((line) => {
      const product = findEdition(line);
      if (!product) return [];
      const discountPercent = 30;
      const originalPrice = ethToWei(product.edition.priceEth);
      const offeredPrice = originalPrice * BigInt(100 - discountPercent) / 100n;
      return [{
        ...product,
        quantity: line.quantity,
        discountPercent,
        originalPriceEth: product.edition.priceEth,
        offeredPriceEth: formatEth(offeredPrice),
      }];
    });
    return HttpResponse.json(offers);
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
    addActivity(state, owner, 'cart', selection);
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
    const discounts: Record<string, number> = { KURIO10: 10, LANCAMENTO: 5, KURIO30: 30, '1COMPRA': 25 };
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
