import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import type { CartLine } from '@/api/marketplace';
import { CartItems } from '@/components/cart/cart-items';
import { CartRecommendations } from '@/components/cart/cart-recommendations';
import { CartSummary } from '@/components/cart/cart-summary';
import { Button } from '@/components/ui/button';
import { useCart, useCartActions, useCartSummary, marketplaceErrorMessage } from '@/hooks/use-marketplace';

export function CartPage() {
  const navigate = useNavigate();
  const cart = useCart();
  const summary = useCartSummary();
  const { removeItem, updateQuantity, applyCoupon, clearCoupon } = useCartActions();
  const lines = cart.data ?? [];
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);
  const busy = removeItem.isPending || updateQuantity.isPending;

  function remove(line: CartLine) {
    removeItem.mutate({ nftId: line.nft.id, editionId: line.edition.id });
  }

  function changeQuantity(line: CartLine, quantity: number) {
    if (quantity < 1) {
      remove(line);
      return;
    }
    if (quantity <= line.edition.availableQuantity) {
      updateQuantity.mutate({ nftId: line.nft.id, editionId: line.edition.id, quantity });
    }
  }

  const hasLoadError = cart.isError;
  const isEmpty = cart.isSuccess && lines.length === 0;

  return (
    <div className={`mx-auto w-full max-w-[1264px] px-[clamp(16px,6.76vw,28px)] pt-8 md:px-8 md:pt-8 ${isEmpty ? 'pb-8' : 'pb-[342px] md:pb-0'}`}>
      <div className="mb-3 grid h-11 grid-cols-[35px_1fr_35px] items-center lg:hidden">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Voltar ao catálogo"
          onClick={() => void navigate({ to: '/', search: {}, hash: 'catalogo' })}
          className="size-[35px] rounded-full bg-surface-dark text-primary"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Button>
        <h1 className="text-center text-[20px] font-bold leading-6">Carrinho de NFTs</h1>
      </div>

      <nav aria-label="Navegação estrutural" className="mb-3 hidden h-4 items-center justify-center gap-2 text-[15px] font-bold leading-4 lg:flex">
        <Link to="/" hash="catalogo" className="hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Início</Link>
        <span aria-hidden="true">/</span>
        <Link to="/mercado" className="hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Mercado</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Carrinho</span>
      </nav>

        <div className="grid w-full items-start gap-8 lg:grid-cols-[minmax(0,1fr)_332px] lg:gap-8 xl:flex xl:justify-start xl:gap-[86px]">
        <section aria-label="Itens do carrinho" className="min-w-0 lg:max-w-[782px] xl:w-[782px] xl:shrink-0">
          <div className="mb-3 hidden h-[29px] grid-cols-[250px_77px_75px_87px_24px] items-start justify-between border-b border-border-soft pb-3 text-[16px] leading-4 lg:grid">
            <span className="font-bold">NFTs</span><span>Preço</span><span className="font-bold">Edições</span><span>Total</span><span aria-hidden="true" />
          </div>

          {hasLoadError ? (
            <div className="grid min-h-44 place-content-center justify-items-center gap-3 rounded-md bg-surface p-6 text-center">
              <p role="alert" className="text-copy-secondary">{marketplaceErrorMessage(cart.error, 'Não foi possível carregar o carrinho.')}</p>
              <Button type="button" variant="outline" onClick={() => void cart.refetch()}>Tentar novamente</Button>
            </div>
          ) : isEmpty ? (
            <div className="grid min-h-64 place-content-center justify-items-center gap-4 rounded-md bg-surface p-8 text-center">
              <ShoppingCart size={30} className="text-primary" aria-hidden="true" />
              <div className="grid gap-2">
                <h2 className="text-body-large-18-bold-24">Seu carrinho está vazio</h2>
                <p className="text-caption-13-regular-22 text-copy-secondary">Explore o catálogo e adicione NFTs para continuar.</p>
              </div>
              <Button asChild><Link to="/" hash="catalogo">Explorar NFTs</Link></Button>
            </div>
          ) : (
            <CartItems
              lines={lines}
              pending={cart.isPending}
              busy={busy}
              onRemove={remove}
              onChangeQuantity={changeQuantity}
            />
          )}

          {(removeItem.isError || updateQuantity.isError) && (
            <p role="alert" className="mt-3 text-caption-12-regular-16 text-primary">
              {marketplaceErrorMessage(removeItem.error ?? updateQuantity.error, 'Não foi possível atualizar o carrinho. Tente novamente.')}
            </p>
          )}
        </section>

        {!isEmpty && !hasLoadError && (
          <CartSummary
            data={summary.data}
            itemCount={itemCount}
            pending={cart.isPending || summary.isPending}
            summaryError={summary.error}
            couponError={applyCoupon.error}
            couponPending={applyCoupon.isPending}
            clearCouponPending={clearCoupon.isPending}
            onApplyCoupon={(code, onSuccess) => applyCoupon.mutate(code, { onSuccess })}
            onClearCoupon={() => clearCoupon.mutate()}
          />
        )}
      </div>

      {!isEmpty && !hasLoadError && <CartRecommendations />}
    </div>
  );
}
