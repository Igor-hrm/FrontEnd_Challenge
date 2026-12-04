import { useState } from 'react';
import { Outlet } from '@tanstack/react-router';
import { Header } from '@/components/header';
import { CartDrawer } from '@/components/cart-drawer';
import { HomeFooter } from '@/components/home/home-footer';
import { useCatalogRealtime } from '@/hooks/use-catalog-realtime';
import { useCart } from '@/hooks/use-marketplace';

export function App() {
  useCatalogRealtime();
  const [cartOpen, setCartOpen] = useState(false);
  const cart = useCart();
  const cartCount = cart.data?.reduce((total, line) => total + line.quantity, 0) ?? 0;
  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <Header cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />
      <main>
        <Outlet />
      </main>
      <div className="mx-auto mt-4 w-full max-w-[1264px] px-6 pb-[calc(clamp(7rem,33vw,10rem)+env(safe-area-inset-bottom))] sm:mt-10 md:px-8 md:pb-0 xl:mt-[72px]">
        <HomeFooter />
      </div>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
