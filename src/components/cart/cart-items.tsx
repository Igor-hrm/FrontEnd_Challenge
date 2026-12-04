import { Link } from '@tanstack/react-router';
import { Minus, Plus } from 'lucide-react';
import { ethToWei } from '@/api/catalog-search';
import type { CartLine } from '@/api/marketplace';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface CartItemsProps {
  lines: CartLine[];
  pending: boolean;
  busy: boolean;
  onRemove: (line: CartLine) => void;
  onChangeQuantity: (line: CartLine, quantity: number) => void;
}

function QuantityControl({
  line,
  busy,
  onChangeQuantity,
}: Pick<CartItemsProps, 'busy' | 'onChangeQuantity'> & { line: CartLine }) {
  const atLimit = line.quantity >= line.edition.availableQuantity;

  return (
    <div className="flex h-7 items-center justify-end gap-3 lg:h-[30px] lg:justify-center" aria-label={`Quantidade de ${line.nft.name}`}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Diminuir quantidade de ${line.nft.name}`}
        disabled={busy}
        onClick={() => onChangeQuantity(line, line.quantity - 1)}
        className="size-6 rounded-full bg-surface-dark text-primary hover:bg-primary hover:text-ink lg:h-[30px] lg:w-5 lg:border lg:border-canvas lg:bg-primary lg:text-ink lg:shadow-[0_4px_6px_rgba(20,13,10,0.15)]"
      >
        <Minus size={16} aria-hidden="true" />
      </Button>
      <span className="min-w-3 text-center text-body-14-regular-22 tabular-nums lg:text-[17px] lg:leading-6" aria-live="polite">{line.quantity}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Aumentar quantidade de ${line.nft.name}`}
        disabled={busy || atLimit}
        onClick={() => onChangeQuantity(line, line.quantity + 1)}
        className="size-6 rounded-full bg-primary text-ink hover:bg-primary/90 lg:h-[30px] lg:w-5 lg:border lg:border-canvas lg:shadow-[0_4px_6px_rgba(20,13,10,0.15)]"
      >
        <Plus size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}

function CartLineItem({ line, busy, onRemove, onChangeQuantity }: Omit<CartItemsProps, 'lines' | 'pending'> & { line: CartLine }) {
  const hundredths = (ethToWei(line.edition.priceEth) * BigInt(line.quantity) + 5_000_000_000_000_000n) / 10_000_000_000_000_000n;
  const lineTotal = `${hundredths / 100n}.${(hundredths % 100n).toString().padStart(2, '0')}`;

  return (
    <li className="grid h-[clamp(88px,24.15vw,100px)] min-[414px]:h-[100px] grid-cols-[clamp(88px,24.15vw,100px)_minmax(0,1fr)] overflow-hidden rounded-[14px] bg-surface shadow-[0_6px_20px_rgba(10,6,4,0.45)] lg:h-[70px] lg:grid-cols-[24px_250px_77px_75px_87px] lg:items-center lg:justify-between lg:gap-0 lg:rounded-none lg:pr-6 lg:shadow-none">
      <Button type="button" variant="ghost" size="icon" aria-label={`Remover ${line.nft.name} do carrinho`} disabled={busy} onClick={() => onRemove(line)} className="hidden size-6 text-copy-secondary hover:text-primary lg:grid">
        <img src="/icons/cart-delete.svg" alt="" width={18} height={20} aria-hidden="true" />
      </Button>
      <Link to="/mercado/nfts/$id" params={{ id: line.nft.id }} aria-label={`Ver ${line.nft.name}`} className="group block h-full min-w-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex lg:items-center lg:gap-4">
        <img src={line.nft.imageUrl} alt={`Arte de ${line.nft.name}`} width={100} height={100} className="interactive-media-scale size-full object-cover lg:size-[70px] lg:shrink-0 lg:rounded-[6px]" />
        <div className="hidden min-w-0 space-y-1 lg:block">
          <p className="truncate text-[16px] font-bold leading-4 group-hover:text-primary">{line.nft.name}</p>
          <p className="truncate text-[14px] leading-4 text-copy-secondary">ID do token: #{line.nft.tokenId ?? line.nft.id.replace(/\D/g, '').padStart(4, '0')}</p>
        </div>
      </Link>

      <div className="relative min-w-0 px-2 pt-2 lg:hidden">
        <Link to="/mercado/nfts/$id" params={{ id: line.nft.id }} className="block max-w-[calc(100%-4.5rem)] truncate text-[15px] font-bold leading-4 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{line.nft.name}</Link>
        <p className="mt-0.5 truncate text-caption-12-regular-16 text-copy-secondary">Edição: {line.edition.name}</p>
        <p className="absolute bottom-2 left-2 text-body-large-18-bold-16 text-primary">{line.edition.priceEth} ETH</p>
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <QuantityControl line={line} busy={busy} onChangeQuantity={onChangeQuantity} />
        </div>
      </div>

      <span className="hidden whitespace-nowrap text-[16px] font-bold leading-4 text-[#cfb28c] lg:block">{line.edition.priceEth} ETH</span>
      <div className="hidden lg:block"><QuantityControl line={line} busy={busy} onChangeQuantity={onChangeQuantity} /></div>
      <strong className="hidden text-[16px] font-bold leading-4 text-primary lg:block">{lineTotal} ETH</strong>
    </li>
  );
}

function CartItemSkeleton({ index }: { index: number }) {
  return (
    <li aria-hidden="true" className={`grid h-[clamp(88px,24.15vw,100px)] min-[414px]:h-[100px] grid-cols-[clamp(88px,24.15vw,100px)_minmax(0,1fr)] overflow-hidden rounded-[14px] bg-surface shadow-[0_6px_20px_rgba(10,6,4,0.45)] lg:h-[70px] lg:grid-cols-[24px_250px_77px_75px_87px] lg:items-center lg:justify-between lg:gap-0 lg:rounded-none lg:pr-6 lg:shadow-none ${index === 3 ? 'lg:hidden' : ''}`}>
      <Skeleton className="hidden size-6 lg:block" />
      <div className="flex h-full min-w-0 items-center gap-4 lg:w-[250px]">
        <Skeleton className="size-full lg:size-[70px] lg:shrink-0" />
        <div className="hidden min-w-0 flex-1 gap-2 lg:grid"><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-3/5" /></div>
      </div>
      <div className="grid content-start gap-2 px-2 pt-2 lg:hidden"><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-2/5" /><Skeleton className="mt-1 h-4 w-1/3" /></div>
      <Skeleton className="hidden h-6 w-20 lg:block" />
      <Skeleton className="hidden h-4 w-16 lg:block" />
    </li>
  );
}

export function CartItems({ lines, pending, busy, onRemove, onChangeQuantity }: CartItemsProps) {
  if (pending) {
    return (
    <ul role="status" aria-busy="true" aria-label="Carregando itens do carrinho" className="grid gap-5 lg:gap-3">
        {[0, 1, 2, 3].map((index) => <CartItemSkeleton key={index} index={index} />)}
      </ul>
    );
  }

  return (
    <ul className="grid gap-5 lg:gap-3">
      {lines.map((line) => (
        <CartLineItem
          key={`${line.nft.id}-${line.edition.id}`}
          line={line}
          busy={busy}
          onRemove={onRemove}
          onChangeQuantity={onChangeQuantity}
        />
      ))}
    </ul>
  );
}
