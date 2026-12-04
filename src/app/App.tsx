import { Outlet, useRouterState } from '@tanstack/react-router';
import { Header } from '@/components/header';
import { HomeFooter } from '@/components/home/home-footer';
import { useCatalogRealtime } from '@/hooks/use-catalog-realtime';
import { useCart } from '@/hooks/use-marketplace';

export function App() {
  useCatalogRealtime();
  const cart = useCart();
  const isCartPage = useRouterState({ select: (state) => state.location.pathname === '/carrinho' });
  const cartCount = cart.data?.reduce((total, line) => total + line.quantity, 0) ?? 0;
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
