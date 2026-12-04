import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Heart, Mail, Share2, Twitter } from 'lucide-react';
import type { Nft } from '@/api/nfts';
import { Button } from '@/components/ui/button';
import { CartDrawer } from '@/components/cart-drawer';
import { useAccount, useCart, useCartActions, useFavorites, useFavoriteAction, marketplaceErrorMessage } from '@/hooks/use-marketplace';

interface QuantitySelectorProps {
  count: number;
  disabled: boolean;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}

function QuantitySelector({ count, disabled, canIncrease, onDecrease, onIncrease }: QuantitySelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[15px] font-medium text-copy-secondary">Qtd.</span>
      <Button
        type="button"
        size="sm"
        aria-label="Diminuir quantidade"
        disabled={disabled || count <= 1}
        onClick={onDecrease}
        className="h-[30px] w-5 min-w-5 rounded-full border border-ink p-0 shadow-[0_4px_6px_rgba(20,13,10,0.15)]"
      >
        −
      </Button>
      <output aria-live="polite" className="min-w-4 text-center text-lg font-medium leading-[25px]">
        {count}
      </output>
      <Button
        type="button"
        size="sm"
        aria-label="Aumentar quantidade"
        disabled={disabled || !canIncrease}
        onClick={onIncrease}
        className="h-[30px] w-5 min-w-5 rounded-full border border-ink p-0 shadow-[0_4px_6px_rgba(20,13,10,0.15)]"
      >
        +
      </Button>
    </div>
  );
}

function RatingStars({ rating }: { rating: string }) {
  const filledStars = Math.floor(Number(rating));

  return (
    <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => index < filledStars ? (
        <img key={index} src="/icons/nft/star.svg" alt="" className="size-[15px]" />
      ) : (
        <span
          key={index}
          className="size-[15px] bg-copy-secondary"
          style={{
            maskImage: "url('/icons/nft/star.svg')",
            WebkitMaskImage: "url('/icons/nft/star.svg')",
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            maskSize: 'contain',
            WebkitMaskSize: 'contain',
          }}
        />
      ))}
    </span>
  );
}

export function NftPurchase({ nft }: { nft: Nft }) {
  const [editionId, setEditionId] = useState(nft.editions[0]?.id);
  const [quantity, setQuantity] = useState(1);
  const [open, setOpen] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const account = useAccount();
  const cart = useCart();
  const { addItem } = useCartActions();
  const favorites = useFavorites();
  const favorite = useFavoriteAction();
  const selected = !!favorites.data?.some(item => item.id === nft.id);
  const edition = nft.editions.find(item => item.id === editionId);
  const inCart = cart.data?.find(item => item.nft.id === nft.id && item.edition.id === editionId)?.quantity ?? 0;
  const available = Math.max(0, (edition?.availableQuantity ?? 0) - inCart);
  const count = Math.min(quantity, available);
  const rating = nft.rating ?? '4.8';
  const reviewCount = nft.reviewSummaries?.length ?? 0;
  const error = addItem.error ?? favorite.error;

  async function buy() {
    if (!edition || !count || addItem.isPending) return;
    try {
      await addItem.mutateAsync({ nftId: nft.id, editionId: edition.id, quantity: count });
      setOpen(true);
    } catch {
      // The mutation error is displayed below.
    }
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: nft.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setShareMessage('Link copiado.');
      }
    } catch {
      setShareMessage('Não foi possível compartilhar agora.');
    }
  }

  function shareOnX() {
    const shareUrl = new URL('https://twitter.com/intent/tweet');
    shareUrl.searchParams.set('text', `Confira ${nft.name} no Kurio.`);
    shareUrl.searchParams.set('url', window.location.href);
    window.open(shareUrl.toString(), '_blank', 'noopener,noreferrer');
  }

  function changeEdition(nextEditionId: string) {
    setEditionId(nextEditionId);
    setQuantity(1);
    addItem.reset();
  }

  function changeQuantity(nextQuantity: number) {
    setQuantity(Math.min(Math.max(1, nextQuantity), available));
  }

  return (
    <>
      <section className="grid content-start gap-5 rounded-t-[31px] bg-surface p-6 md:gap-3 md:rounded-none md:bg-transparent md:p-0">
        <div className="order-1 flex items-center justify-between gap-3 md:block">
          <h1 className="text-xl font-bold md:text-heading-28-bold">{nft.name}</h1>
          <div
            className="flex h-[27px] min-w-[80px] items-center justify-center gap-1 rounded-full border border-primary px-1 text-sm md:hidden"
            aria-label={`Nota ${rating} de 5, ${reviewCount} avaliações`}
          >
            <img src="/icons/nft/star.svg" alt="" className="size-[14px]" />
            <span className="text-foreground">{rating}</span>
            <span className="text-copy-secondary">({reviewCount})</span>
          </div>
        </div>

        <div className="order-2 hidden items-start gap-3 border-b border-border-soft pb-3 md:flex md:flex-col xl:flex-row xl:items-center xl:justify-between">
          <strong className="shrink-0 whitespace-nowrap text-[22px] font-bold leading-4 text-[#E89B55]">
            {edition?.priceEth ?? '—'} ETH
          </strong>
          <div
            className="flex w-full min-w-0 items-center gap-3 xl:w-auto xl:justify-end"
            aria-label={`Nota ${rating} de 5, ${reviewCount} avaliações de colecionadores`}
          >
            <RatingStars rating={rating} />
            <span className="whitespace-nowrap text-[15px] text-foreground xl:hidden">{reviewCount} avaliações</span>
            <span className="hidden whitespace-nowrap text-[15px] text-foreground xl:inline">{reviewCount} avaliações de colecionadores</span>
          </div>
        </div>

        <div className="order-3 grid gap-2 text-body-14-regular-24">
          <h2 className="font-bold">Sobre este NFT:</h2>
          <p className="text-copy-secondary">{nft.description}</p>
        </div>

        <fieldset className="order-4">
          <legend className="mb-2 text-[15px] font-bold leading-4">Edição:</legend>
          <div className="flex flex-wrap gap-3">
            {nft.editions.map(item => (
              <Button
                key={item.id}
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={editionId === item.id}
                disabled={!item.availableQuantity}
                onClick={() => changeEdition(item.id)}
                className="h-7 rounded-full px-2.5 text-sm aria-pressed:border-primary aria-pressed:text-primary"
              >
                {item.name.toUpperCase()}
              </Button>
            ))}
          </div>
        </fieldset>

        <div className="order-5 grid gap-3 text-[15px] text-[#B39463] md:order-6">
          <p>ID do token: {nft.tokenId ?? nft.id}</p>
          <p>Coleção: {nft.collection}</p>
          <p>Atributos: {nft.attributes?.join(', ') ?? nft.category}</p>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={selected ? 'Remover NFT dos favoritos' : 'Adicionar NFT aos favoritos'}
              aria-pressed={selected}
              disabled={!account.data || favorite.isPending}
              onClick={() => favorite.mutate({ nft, selected: !selected })}
              className="size-11 shrink-0 rounded-full border-border md:hidden"
            >
              <Heart aria-hidden="true" className={selected ? 'size-5 fill-primary text-primary' : 'size-5 text-primary'} />
            </Button>
        </div>

        <div className="order-6 -mx-6 mt-1 grid gap-5 rounded-t-[40px] bg-surface px-6 pb-9 pt-5 shadow-[0_0_10px_rgba(10,6,4,0.45)] md:order-5 md:mx-0 md:mt-0 md:flex md:flex-col md:items-start md:justify-between md:gap-4 md:rounded-none md:bg-transparent md:p-0 md:shadow-none xl:flex-row xl:items-center xl:gap-4">
          <div className="flex items-center justify-between gap-4 md:justify-start">
            <QuantitySelector
              count={count}
              disabled={addItem.isPending}
              canIncrease={count < available}
              onDecrease={() => changeQuantity(count - 1)}
              onIncrease={() => changeQuantity(count + 1)}
            />
            <strong className="text-xl font-bold text-[#E89B55] md:hidden">
              {edition?.priceEth ?? '—'} ETH
            </strong>
            <span className="sr-only" aria-live="polite">
              {available ? `${available} unidades disponíveis` : 'Edição esgotada'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={() => void buy()}
              disabled={!account.isSuccess || !cart.isSuccess || !count || addItem.isPending}
              className="h-[60px] w-[196px] max-w-[calc(100%-72px)] shrink-0 rounded-[40px] bg-[linear-gradient(100.366deg,#d28a4c_3.9595%,rgba(210,138,76,0.8)_121.97%)] px-6 text-base font-bold leading-5 md:h-[35px] md:w-auto md:max-w-none md:text-sm md:min-w-[110px] md:flex-none md:rounded-md md:px-5"
            >
              <span className="md:hidden">{addItem.isPending ? 'Adicionando…' : 'Comprar NFT'}</span>
              <span className="hidden uppercase md:inline">{addItem.isPending ? 'Adicionando…' : 'Comprar'}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Abrir carrinho"
              onClick={() => setOpen(true)}
              className="size-[60px] shrink-0 rounded-full border-border bg-[#2F1D15] p-5 md:hidden"
            >
              <img src="/icons/nft/shop.svg" alt="" />
            </Button>



            {account.data ? (
              <Button
                type="button"
                variant="outline"
                aria-pressed={selected}
                disabled={favorite.isPending}
                onClick={() => favorite.mutate({ nft, selected: !selected })}
                className="hidden h-[35px] min-w-[110px] rounded-md px-3 text-[#E89B55] md:inline-flex"
              >
                <Heart aria-hidden="true" className={selected ? 'size-4 fill-primary text-primary' : 'size-4 text-primary'} />
                {selected ? 'Favoritado' : 'Favoritar'}
              </Button>
            ) : (
              <Button asChild variant="outline" className="hidden h-[35px] rounded-md px-3 md:inline-flex">
                <Link to="/entrar" search={{ retorno: '/favoritos' }}>Entrar para favoritar</Link>
              </Button>
            )}
          </div>
        </div>

        <div className="order-7 flex flex-wrap items-center gap-3 text-sm">
          <span>Compartilhar este NFT:</span>
          <Button variant="ghost" size="icon" aria-label="Compartilhar NFT" onClick={() => void share()}>
            <Share2 aria-hidden="true" />
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="Enviar NFT por e-mail">
            <a href={`mailto:?subject=${encodeURIComponent(nft.name)}&body=${encodeURIComponent(window.location.href)}`}>
              <Mail aria-hidden="true" />
            </a>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Compartilhar este NFT no X (Twitter)" onClick={shareOnX}>
            <Twitter aria-hidden="true" />
          </Button>
          <span role="status" className="text-xs text-copy-secondary">{shareMessage}</span>
        </div>

        {error && (
          <p role="alert" className="order-8 text-sm text-primary">
            {marketplaceErrorMessage(error, 'Não foi possível concluir. Tente novamente.')}
          </p>
        )}
      </section>
      <CartDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}
