import { Outlet, useRouterState } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Header } from '@/components/header';
import { HomeFooter } from '@/components/home/home-footer';
import { useCatalogRealtime } from '@/hooks/use-catalog-realtime';
import { useCart } from '@/hooks/use-marketplace';
import { authBackgroundStorageKey, readAuthBackgroundUrl } from '@/lib/auth-background';

export function App() {
  useCatalogRealtime();
  const cart = useCart();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isCartPage = pathname === '/carrinho';
  const isAccountPage = pathname === '/entrar' || pathname === '/cadastro';
  const cartCount = cart.data?.reduce((total, line) => total + line.quantity, 0) ?? 0;
  const currentUrl = typeof window === 'undefined' ? '' : `${window.location.pathname}${window.location.search}`;
  const isBackgroundFrame = typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('__auth_background') === '1';
  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
  const authBackgroundUrl = readAuthBackgroundUrl();

  useEffect(() => {
    if (!isAccountPage && !isBackgroundFrame && currentUrl) {
      window.sessionStorage.setItem(authBackgroundStorageKey, currentUrl);
    }
  }, [currentUrl, isAccountPage, isBackgroundFrame]);

  if (isAccountPage) {
    return (
      <div className="min-h-screen bg-canvas text-foreground">
        {!isEmbedded && (
          <iframe
            title="Página atual"
            aria-hidden="true"
            tabIndex={-1}
            src={authBackgroundUrl}
            className="pointer-events-none fixed inset-0 z-0 hidden h-screen w-screen border-0 md:block"
          />
        )}
        <main className="relative z-10"><Outlet /></main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <Header cartCount={cartCount} />
      <main>
        <Outlet />
      </main>
      <div className={`mx-auto w-full max-w-[1264px] px-6 md:px-8 ${isCartPage ? 'hidden lg:block xl:mt-[96px]' : 'mt-4 pb-[calc(clamp(7rem,33vw,10rem)+env(safe-area-inset-bottom))] sm:mt-10 md:pb-0 xl:mt-[72px]'}`}>
        <HomeFooter />
      </div>
    </div>
  );
}
