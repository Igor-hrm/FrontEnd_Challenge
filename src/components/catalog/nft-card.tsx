import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Eye, Heart, MoreHorizontal, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccount, useCartActions, useFavoriteAction, useFavorites, marketplaceErrorMessage } from '@/hooks/use-marketplace';
import type { Nft } from '@/api/nfts';

export function NftCard({ nft }: { nft: Nft }) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const account = useAccount();
  const favorites = useFavorites();
  const favoriteAction = useFavoriteAction();
  const cartAction = useCartActions();
  const navigate = useNavigate();
  const selected = Boolean(favorites.data?.some((item) => item.id === nft.id));
  const edition = nft.editions[0];
  const outOfStock = !edition || edition.availableQuantity === 0;
  const error = favoriteAction.error ?? cartAction.addItem.error;

  function toggleFavorite() {
    if (!account.data) {
      void navigate({ to: '/entrar', search: { retorno: '/favoritos' } });
      return;
    }
    favoriteAction.mutate({ nft, selected: !selected });
  }

  function addToCart() {
    if (edition) cartAction.addItem.mutate({ nftId: nft.id, editionId: edition.id });
  }

  return (
    <article className="group relative rounded-xl focus-within:z-10">
      <Link
        to="/mercado/nfts/$id"
        params={{ id: nft.id }}
        aria-label={`Ver detalhes de ${nft.name}`}
        className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative flex aspect-square items-start rounded-2xl bg-surface p-1 pt-3 xl:aspect-auto xl:h-[300px] xl:items-center xl:rounded-sm xl:pt-1">
          <div className="h-full w-full overflow-hidden rounded-[inherit]">
            <img
              src={nft.imageUrl}
              alt={`Arte de ${nft.name}`}
              width={250}
              height={250}
              loading="lazy"
              className="interactive-media-scale size-full rounded-[inherit] object-cover"
            />
          </div>
          {nft.rare && <span className="absolute left-1 top-0 flex h-[29px] w-20 items-center justify-start bg-primary px-3 text-body-14-medium-16 uppercase text-ink">Raro</span>}
        </div>
        <h3 className="mt-2 break-words text-caption-13-medium group-hover:text-primary xl:mt-3 xl:text-body-14-medium-16">{nft.name}</h3>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 xl:mt-3">
          <p className="shrink-0 whitespace-nowrap text-body-large-18-bold-16 text-primary">{edition?.priceEth ?? '—'} ETH</p>
          {edition?.compareAtPriceEth && (
            <del className="whitespace-nowrap text-body-large-18-regular text-copy-secondary">{edition.compareAtPriceEth} ETH</del>
          )}
        </div>
      </Link>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Ações de ${nft.name}`}
        aria-expanded={actionsOpen}
        aria-controls={`actions-${nft.id}`}
        onClick={() => setActionsOpen((open) => !open)}
        className="absolute right-3 top-12 z-10 size-9 rounded-full bg-canvas/90 md:hidden"
      >
        <MoreHorizontal size={19} aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={selected ? `Remover ${nft.name} dos favoritos` : `Adicionar ${nft.name} aos favoritos`}
        aria-pressed={selected}
        disabled={!account.isSuccess || favoriteAction.isPending}
        onClick={toggleFavorite}
        className={`absolute right-3 top-3 z-10 size-9 rounded-full bg-surface/95 shadow-sm md:hidden ${selected ? 'text-primary' : 'text-copy-secondary'}`}
      >
        <Heart size={17} aria-hidden="true" className={selected ? 'fill-primary' : ''} />
      </Button>

      <div id={`actions-${nft.id}`} className={`absolute right-3 top-[6.75rem] z-10 flex flex-col gap-2 rounded-full bg-canvas/95 p-1.5 shadow-lg transition-opacity md:right-3 md:top-3 md:flex-row md:bg-canvas/90 md:shadow-none ${actionsOpen ? 'opacity-100' : 'pointer-events-none opacity-0 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100'}`}>
        <Button type="button" variant="ghost" size="icon" aria-label={selected ? `Remover ${nft.name} dos favoritos` : `Adicionar ${nft.name} aos favoritos`} aria-pressed={selected} disabled={!account.isSuccess || favoriteAction.isPending} onClick={toggleFavorite} className="hidden size-9 rounded-full bg-surface hover:bg-primary/10 md:grid" title={!account.data ? 'Entre para salvar favoritos' : 'Favoritar'}>
          <Heart size={17} aria-hidden="true" className={selected ? 'fill-primary text-primary' : ''} />
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label={`Adicionar ${nft.name} ao carrinho`} disabled={!account.isSuccess || outOfStock || cartAction.addItem.isPending} onClick={addToCart} className="size-9 rounded-full bg-surface hover:bg-primary/10" title={outOfStock ? 'Edição esgotada' : 'Adicionar ao carrinho'}>
          <ShoppingCart size={17} aria-hidden="true" />
        </Button>
        <Button asChild variant="ghost" size="icon" className="size-9 rounded-full bg-surface hover:bg-primary/10" title="Ver detalhes">
          <Link to="/mercado/nfts/$id" params={{ id: nft.id }} aria-label={`Ver detalhes de ${nft.name}`}><Eye size={17} aria-hidden="true" /></Link>
        </Button>
      </div>
      {(favoriteAction.isSuccess || cartAction.addItem.isSuccess) && <span role="status" className="sr-only">{cartAction.addItem.isSuccess ? `${nft.name} adicionado ao carrinho.` : `${nft.name} atualizado nos favoritos.`}</span>}
      {error && <span role="alert" className="absolute left-0 top-full z-20 mt-1 rounded bg-surface p-2 text-tiny-10-medium text-copy-secondary">{marketplaceErrorMessage(error, 'Não foi possível atualizar. Tente novamente.')}</span>}
    </article>
  );
}
