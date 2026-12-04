import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { ShoppingCart, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useMinimumVisibleLoading } from '@/hooks/use-minimum-visible-loading';
import { useCart, useCartActions, marketplaceErrorMessage } from '@/hooks/use-marketplace';

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cart = useCart();
  const { removeItem } = useCartActions();
  const showLoadingSkeleton = useMinimumVisibleLoading(cart.isPending);
  const loadingVisible = cart.isPending || showLoadingSkeleton;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const lines = cart.data ?? [];
  const total = lines.reduce((sum, line) => sum + Number(line.edition.priceEth) * line.quantity, 0);

  return (
    <dialog ref={dialog} aria-labelledby="cart-title" onClose={onClose} onClick={(event) => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(100%,26rem)] max-w-none border-l border-border-soft bg-canvas p-0 text-foreground shadow-2xl backdrop:bg-[#000000]/70 open:animate-in open:slide-in-from-right">
      <div className="grid h-full grid-rows-[auto_1fr_auto]">
        <div className="flex items-center justify-between border-b border-border-soft p-5">
          <h2 id="cart-title" className="text-body-large-18-bold-24">Seu carrinho</h2>
          <Button type="button" variant="ghost" size="icon" aria-label="Fechar carrinho" onClick={() => dialog.current?.close()}><X size={19} /></Button>
        </div>
        <div className="overflow-y-auto p-5">
          {loadingVisible && (
            <div role="status" aria-busy="true">
              <span className="sr-only">Carregando itens do carrinho</span>
              <ul aria-hidden="true" className={`grid gap-4 ${showLoadingSkeleton ? '' : 'invisible'}`}>
                {[0, 1, 2].map((line) => (
                  <li key={line} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3 rounded-md bg-surface p-3">
                    <Skeleton className="size-[4.5rem] rounded" />
                    <div className="grid min-w-0 gap-2">
                      <Skeleton className="h-5 w-4/5" />
                      <Skeleton className="h-4 w-3/5" />
                    </div>
                    <Skeleton className="size-10 rounded-full" />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!loadingVisible && cart.isError && <p role="alert" className="text-copy-secondary">{marketplaceErrorMessage(cart.error, 'Não foi possível carregar o carrinho.')}</p>}
          {!loadingVisible && !cart.isError && lines.length === 0 && <div className="grid justify-items-center gap-3 py-12 text-center"><ShoppingCart className="text-primary" /><p>Seu carrinho está vazio.</p><Button asChild onClick={onClose}><Link to="/" hash="catalogo">Explorar NFTs</Link></Button></div>}
          <ul className="grid gap-4">
            {!loadingVisible && lines.map(({ nft, edition, quantity }) => (
              <li key={`${nft.id}-${edition.id}`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 rounded-md bg-surface p-3">
                <img src={nft.imageUrl} alt="" width={72} height={72} className="interactive-media-scale size-[4.5rem] rounded object-cover" />
                <div className="min-w-0"><p className="truncate text-body-14-medium-20">{nft.name}</p><p className="text-caption-12-regular-16 text-copy-secondary">{edition.name} · {quantity} × {edition.priceEth} ETH</p></div>
                <Button type="button" variant="ghost" size="icon" aria-label={`Remover ${nft.name} do carrinho`} disabled={removeItem.isPending} onClick={() => removeItem.mutate({ nftId: nft.id, editionId: edition.id })}><Trash2 size={17} aria-hidden="true" /></Button>
              </li>
            ))}
          </ul>
        </div>
          {loadingVisible && (
            <div aria-hidden="true" className={`grid gap-3 border-t border-border-soft p-5 ${showLoadingSkeleton ? '' : 'invisible'}`}>
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-24" />
              </div>
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-11 w-full rounded-md" />
            </div>
          )}
          {!loadingVisible && lines.length > 0 && <div className="grid gap-3 border-t border-border-soft p-5"><p className="flex justify-between text-body-14-medium-20"><span>Subtotal</span><strong className="text-primary">{total.toFixed(2)} ETH</strong></p><Button asChild><Link to="/pagamento">Conectar e finalizar</Link></Button></div>}
      </div>
    </dialog>
  );
}
