import { createRootRoute, createRoute, createRouter, Link, redirect } from '@tanstack/react-router';
import { validateCatalogSearch } from '@/api/catalog-search';
import { App } from './App';
import { HomePage } from './pages/home';
import { NftDetailPage } from './pages/nft-detail';
import { FavoritesPage } from './pages/favorites';
import { LoginPage } from './pages/login';
import { PageMessage } from './pages/page-message';
import { CartPage } from './pages/cart';
import { PaymentPage } from './pages/payment';
import { MarketPage } from './pages/market';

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

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/entrar',
  validateSearch: (input: Record<string, unknown>) => ({
    retorno: input.retorno === '/favoritos' ? '/favoritos' as const
      : input.retorno === '/carrinho' ? '/carrinho' as const
        : input.retorno === '/pagamento' ? '/pagamento' as const : '/' as const,
  }),
  component: LoginPage,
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

const routeTree = rootRoute.addChildren([homeRoute, marketRoute, nftRoute, legacyNftRoute, favoritesRoute, cartRoute, paymentRoute, loginRoute, creatorsRoute, learnRoute]);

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
