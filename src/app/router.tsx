import { createRootRoute, createRoute, createRouter, Link, redirect } from '@tanstack/react-router';
import { validateCatalogSearch } from '@/api/catalog-search';
import { App } from './App';
import { HomePage } from './pages/home';
import { NftDetailPage } from './pages/nft-detail';
import { FavoritesPage } from './pages/favorites';
import { LoginPage, RegisterPage } from './pages/login';
import { PageMessage } from './pages/page-message';
import { CartPage } from './pages/cart';
import { PaymentPage } from './pages/payment';
import { MarketPage } from './pages/market';
import { ProfileActivityPage, ProfileOffersPage, ProfilePage, ProfileSectionPage, ProfileWishlistPage } from './pages/profile';
import { WalletsPage } from './pages/wallets';

function NotFoundPage() {
  return (
    <PageMessage title="Página não encontrada">
      <Link to="/" className="rounded-sm text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        Voltar ao início
      </Link>
    </PageMessage>
  );
}

const rootRoute = createRootRoute({ component: App, notFoundComponent: NotFoundPage });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: validateCatalogSearch,
  component: HomePage,
});

const nftRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mercado/nfts/$id',
  component: NftDetailPage,
});

const legacyNftRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/nfts/$id',
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/mercado/nfts/$id', params });
  },
  component: () => null,
});

const favoritesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/favoritos',
  component: FavoritesPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/carrinho',
  component: CartPage,
});

const paymentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/pagamento',
  component: PaymentPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/perfil',
  component: ProfilePage,
});

const profileOffersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/perfil/ofertas',
  component: ProfileOffersPage,
});

const profileWalletsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/perfil/carteiras',
  component: WalletsPage,
});

const profileActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/perfil/atividade',
  component: ProfileActivityPage,
});

const profileWishlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/perfil/lista-de-interesse',
  component: ProfileWishlistPage,
});

const profileDownloadsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/perfil/arquivos-baixados',
  component: () => <ProfileSectionPage section="downloads" />,
});

const profileSupportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/perfil/suporte',
  component: () => <ProfileSectionPage section="support" />,
});

function validateAccountSearch(input: Record<string, unknown>) {
  const returnPaths = [
    '/', '/favoritos', '/carrinho', '/pagamento', '/perfil', '/perfil/ofertas',
    '/perfil/carteiras', '/perfil/atividade', '/perfil/lista-de-interesse',
    '/perfil/arquivos-baixados', '/perfil/suporte',
  ] as const;
  const requestedPath = input.retorno as (typeof returnPaths)[number];
  return { retorno: returnPaths.includes(requestedPath) ? requestedPath : '/' };
}

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/entrar',
  validateSearch: validateAccountSearch,
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cadastro',
  validateSearch: validateAccountSearch,
  component: RegisterPage,
});

const marketRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mercado',
  validateSearch: validateCatalogSearch,
  component: MarketPage,
});

const creatorsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/criadores',
  component: () => (
    <PageMessage title="Criadores">
      O conteúdo de criadores está indisponível nesta versão do Kurio.
    </PageMessage>
  ),
});

const learnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/aprenda',
  component: () => (
    <PageMessage title="Aprenda">
      O conteúdo de aprendizagem está indisponível nesta versão do Kurio.
    </PageMessage>
  ),
});

const routeTree = rootRoute.addChildren([homeRoute, marketRoute, nftRoute, legacyNftRoute, favoritesRoute, cartRoute, paymentRoute, profileRoute, profileOffersRoute, profileWalletsRoute, profileActivityRoute, profileWishlistRoute, profileDownloadsRoute, profileSupportRoute, loginRoute, registerRoute, creatorsRoute, learnRoute]);

export const router = createRouter({
  routeTree,
  // Search parameters are scalar. Keep decimal ETH values as strings from the URL.
  parseSearch: (search) => Object.fromEntries(new URLSearchParams(search)),
  stringifySearch: (search) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(search)) {
      if (value !== undefined) params.set(key, String(value));
    }
    return params.size ? `?${params}` : '';
  },
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
