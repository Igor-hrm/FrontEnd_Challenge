import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { ethToWei } from '@/api/catalog-search';
import type { CartSummary as CartSummaryData } from '@/api/marketplace';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { marketplaceErrorMessage } from '@/hooks/use-marketplace';
import { useMinimumVisibleLoading } from '@/hooks/use-minimum-visible-loading';

interface CartSummaryProps {
  data?: CartSummaryData;
  itemCount: number;
  pending: boolean;
  summaryError?: unknown;
  couponError?: unknown;
  couponPending: boolean;
  clearCouponPending: boolean;
  onApplyCoupon: (code: string, onSuccess: () => void) => void;
  onClearCoupon: () => void;
}

function formatTwoDecimals(value: string | undefined) {
  if (!value) return '0.00';
  const roundedHundredths = (ethToWei(value) + 5_000_000_000_000_000n) / 10_000_000_000_000_000n;
  return `${roundedHundredths / 100n}.${(roundedHundredths % 100n).toString().padStart(2, '0')}`;
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 text-[15px] leading-[normal] ${strong ? 'min-h-4 font-bold text-[16px] !leading-4' : 'min-h-5'}`}>
      <span className="shrink-0">{label}</span>
      <span className={`text-right text-[18px] leading-4 tabular-nums ${strong ? 'text-primary' : ''}`}>{value}</span>
    </div>
  );
}

export function CartSummary({
  data,
  itemCount,
  pending,
  summaryError,
  couponError,
  couponPending,
  clearCouponPending,
  onApplyCoupon,
  onClearCoupon,
}: CartSummaryProps) {
  const [code, setCode] = useState('');
  const showLoadingSkeleton = useMinimumVisibleLoading(pending);
  const loadingVisible = pending || showLoadingSkeleton;
  const isBusy = couponPending || clearCouponPending;
  const appliedCoupon = data?.coupon;

  function submitCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!code.trim()) return;
    onApplyCoupon(code, () => setCode(''));
  }

  return (
    <aside aria-labelledby="cart-summary-title" className="fixed inset-x-0 bottom-0 z-30 mx-auto grid max-w-[414px] content-start gap-3 rounded-t-[40px] bg-surface px-6 pt-6 pb-[calc(36px+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(10,6,4,0.4)] md:static md:max-w-none md:gap-5 md:rounded-md md:border md:border-border-soft md:bg-surface md:p-6 md:shadow-none lg:sticky lg:top-6 lg:w-[332px] lg:shrink-0 lg:gap-6 lg:border-0 lg:bg-transparent lg:p-0">
      <header className="hidden gap-3 border-b border-border-soft pb-3 lg:grid">
        <h2 id="cart-summary-title" className="text-[18px] font-bold leading-4">Resumo da carteira</h2>
      </header>

      <div className="grid gap-2 lg:gap-2">
      <label htmlFor="cart-coupon" className="hidden text-[14px] font-bold leading-4 lg:block">Código promocional</label>
      <form onSubmit={submitCoupon} className="flex h-[50px] min-w-0 overflow-hidden rounded-full border border-border-soft bg-canvas shadow-[0_6px_20px_rgba(10,6,4,0.2)] md:rounded-md md:shadow-none lg:h-10 lg:rounded-[3px] lg:border-primary">
        <input
          id="cart-coupon"
          name="coupon"
          aria-label="Código promocional"
          type="text"
          autoComplete="off"
          maxLength={32}
          value={appliedCoupon?.code ?? code}
          onChange={(event) => setCode(event.currentTarget.value)}
          disabled={Boolean(appliedCoupon) || isBusy || itemCount === 0}
          placeholder="Digite o código promocional..."
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-caption-12-regular-16 text-foreground placeholder:text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:opacity-80 md:px-2 lg:pl-2"
        />
        {appliedCoupon ? (
          <Button type="button" size="sm" variant="outline" disabled={isBusy} onClick={onClearCoupon} className="h-full w-[97px] shrink-0 rounded-none rounded-r-full border-0 px-2 text-[15px] font-bold md:rounded-r-md lg:w-[102px] lg:rounded-r-[3px]">
            {clearCouponPending ? 'Removendo…' : 'Remover'}
          </Button>
        ) : (
          <Button type="submit" size="sm" disabled={isBusy || itemCount === 0 || !code.trim()} className="h-full w-[97px] shrink-0 rounded-none rounded-r-full px-2 text-[15px] font-bold md:rounded-r-md lg:w-[102px] lg:rounded-r-[3px]">
            {couponPending ? 'Aplicando…' : 'Aplicar'}
          </Button>
        )}
      </form>

      {Boolean(couponError) && <p role="alert" className="p-1 text-caption-12-regular-16 text-primary">{marketplaceErrorMessage(couponError, 'Não foi possível aplicar esse código.')}</p>}
      {appliedCoupon && <p role="status" className="text-caption-12-regular-16 text-copy-secondary">Cupom {appliedCoupon.code} aplicado ({appliedCoupon.discountPercent}% de desconto).</p>}
      </div>

      {Boolean(summaryError) && <p role="alert" className="text-caption-12-regular-16 text-primary">{marketplaceErrorMessage(summaryError, 'Não foi possível atualizar o resumo.')}</p>}

      {loadingVisible ? (
        <div role="status" aria-busy="true" aria-label="Carregando resumo do carrinho" className="grid gap-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <div className="grid gap-1 lg:gap-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="ml-auto h-3 w-1/3" />
          </div>
          <Skeleton className="h-4 w-3/4" />
        </div>
      ) : (
          <div className="grid gap-3">
          <SummaryRow label="Subtotal" value={`${formatTwoDecimals(data?.subtotalEth)} ETH`} />
          <SummaryRow label="Desconto do lançamento" value={`(-) ${formatTwoDecimals(data?.discountEth).padStart(5, '0')}`} />
            <div className="grid gap-1 lg:gap-3">
              <SummaryRow label="Taxa de rede" value={`${data?.networkFeeEth ?? '0'} ETH`} />
              <span className="text-right text-[12px] leading-3 text-primary lg:leading-4">Taxa estimada</span>
            </div>
          <SummaryRow label="Total" value={`${data?.totalEth ?? '0'} ETH`} strong />
        </div>
      )}

      <div className="mt-5 grid justify-items-center gap-3 md:mt-0">
        <Button asChild size="lg" className="h-[60px] w-full rounded-full text-body-14-bold-16 md:rounded-md lg:h-10 lg:rounded-[3px] lg:text-[15px] lg:font-bold">
          <Link to="/pagamento">Conectar e finalizar</Link>
        </Button>
        <Button asChild variant="link" className="hidden h-auto p-0 text-[15px] font-normal text-primary lg:inline-flex">
          <Link to="/" hash="catalogo">Continuar explorando</Link>
        </Button>
      </div>
    </aside>
  );
}
