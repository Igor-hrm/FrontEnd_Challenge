import { useRef, type FormEvent } from 'react';
import { Heart } from 'lucide-react';
import { Link, useMatch, useNavigate } from '@tanstack/react-router';
import { useAccount, useProfile } from '@/hooks/use-marketplace';
import { Button } from './ui/button';

interface HeaderProps {
  cartCount?: number;
}

const focusRing = 'rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
const mobileTab = 'pointer-events-auto absolute top-[68%] grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center';
const navigation = [
  { to: '/', label: 'Início' },
  { to: '/mercado', label: 'Mercado' },
  { to: '/criadores', label: 'Criadores' },
  { to: '/aprenda', label: 'Aprenda' },
] as const;

function HeaderIcon({ name, className = 'size-5' }: { name: string; className?: string }) {
  return <img src={`/icons/header/${name}.svg`} alt="" className={`interactive-media-scale ${className}`} />;
}

function ProfileIcon({ avatarDataUrl }: { avatarDataUrl?: string | null }) {
  if (!avatarDataUrl) return <HeaderIcon name="mobile-profile" />;
  return <img src={avatarDataUrl} alt="" aria-hidden="true" className="size-5 rounded-full object-cover" />;
}

function CartIcon({ count, mobile = false }: { count: number; mobile?: boolean }) {
  return (
    <span className="relative grid size-6 place-items-center">
      <HeaderIcon name={mobile ? 'mobile-cart' : 'desktop-cart'} className={mobile ? 'size-5' : 'size-6'} />
      {count > 0 && (
        <span aria-hidden="true" className="absolute -right-2 -top-1 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] font-bold leading-4 text-ink ring-2 ring-canvas">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </span>
  );
}

export function Header({ cartCount = 0 }: HeaderProps) {
  const account = useAccount();
  const profile = useProfile();
  const avatarDataUrl = account.data ? profile.data?.avatarDataUrl : null;
  const cartLabel = `Carrinho de compras, ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`;
  const home = useMatch({ from: '/', shouldThrow: false });
  const cartPage = useMatch({ from: '/carrinho', shouldThrow: false });
  const marketPage = useMatch({ from: '/mercado', shouldThrow: false });
  const marketNftPage = useMatch({ from: '/mercado/nfts/$id', shouldThrow: false });
  const navigate = useNavigate({ from: '/' });
  const desktopSearch = useRef<HTMLDetailsElement>(null);

  function searchCatalog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    if (desktopSearch.current) desktopSearch.current.open = false;
    void navigate({
      to: marketPage || marketNftPage ? '/mercado' : '/',
      search: (previous) => ({ ...previous, q: q || undefined, page: undefined }),
      hash: 'catalogo',
    });
  }

  function openFilters() {
    const dialog = document.getElementById('catalog-filters');
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  }

  return (
    <header>
      <div className={`mx-auto w-full max-w-[1264px] px-6 md:px-8 ${cartPage ? 'pt-0' : 'pt-10'} md:pt-6`}>
        {home && (
        <div className="flex gap-2 md:hidden">
          <form role="search" onSubmit={searchCatalog} className="flex min-w-0 flex-1 items-center gap-1 rounded-[10px] bg-surface px-2">
            <Button type="submit" variant="ghost" size="icon" aria-label="Buscar NFTs" className="shrink-0">
              <HeaderIcon name="mobile-search" className="size-[22px]" />
            </Button>
            <input
              key={home?.search.q}
              name="q"
              type="search"
              aria-label="Buscar coleções"
              placeholder="Explorar coleções"
              defaultValue={home?.search.q}
              maxLength={100}
              className="h-[45px] min-w-0 w-full rounded-sm bg-transparent text-body-14-medium-20 placeholder:text-copy-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            />
          </form>
          <Button type="button" variant="ghost" size="icon" className="size-[45px] shrink-0 disabled:opacity-100" aria-label="Filtros" aria-haspopup="dialog" onClick={openFilters} disabled={!home}>
            <HeaderIcon name="mobile-filter" className="size-full" />
          </Button>
        </div>
        )}

        <div className="relative hidden h-[45px] items-center justify-between gap-3 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:h-px before:bg-border md:flex xl:gap-8">
          <Link to="/" aria-label="Kurio, início" className={`${focusRing} group inline-flex h-[34.3px] shrink-0 items-center text-body-14-bold-16 tracking-[0.1em] hover:text-primary xl:w-40`}>
            <span className="motion-safe:transition-transform motion-safe:group-hover:scale-105">KURIO</span>
          </Link>
          <nav aria-label="Navegação principal" className="flex h-full items-center gap-5 font-mono xl:w-[401px] xl:justify-between xl:gap-10">
            {navigation.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to !== '/mercado', includeSearch: false }}
                data-active={(cartPage || marketNftPage) && to === '/mercado' ? 'true' : undefined}
                className={`${focusRing} site-nav-link group relative grid h-full place-items-center whitespace-nowrap text-body-large-16-regular-16 ${(cartPage || marketNftPage) && to === '/mercado' ? 'text-primary' : 'text-foreground'} hover:text-primary aria-[current=page]:text-primary motion-safe:transition-colors`}
              >
                <span className="motion-safe:transition-transform motion-safe:group-hover:scale-105">{label}</span>
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2 xl:gap-7">
            <details ref={desktopSearch} className="relative" onToggle={(event) => {
              if (event.currentTarget.open) event.currentTarget.querySelector('input')?.focus();
            }}>
              <summary aria-label="Abrir busca" className={`${focusRing} grid h-[35px] w-[25px] cursor-pointer list-none place-items-center marker:content-none [&::-webkit-details-marker]:hidden`}>
                <HeaderIcon name="desktop-search" className="size-6" />
              </summary>
              <form role="search" onSubmit={searchCatalog} onKeyDown={(event) => {
                if (event.key === 'Escape' && desktopSearch.current) {
                  desktopSearch.current.open = false;
                  desktopSearch.current.querySelector('summary')?.focus();
                }
              }} className="absolute right-0 z-30 mt-2 flex w-72 gap-2 rounded-md border border-border-soft bg-surface p-3">
                <input key={home?.search.q} name="q" type="search" defaultValue={home?.search.q} maxLength={100} aria-label="Buscar NFTs" placeholder="Buscar NFTs" className="min-w-0 flex-1 rounded-sm bg-canvas p-2 text-caption-13-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                <Button type="submit" size="sm">Buscar</Button>
              </form>
            </details>
            <Button asChild variant="ghost" size="icon" aria-label="Favoritos" className="h-[35px] w-[30px]">
              <Link to="/favoritos"><Heart size={20} aria-hidden="true" /></Link>
            </Button>
            <Button asChild variant="ghost" size="icon" aria-label={cartLabel} className="h-[35px] w-[26px]">
              <Link to="/carrinho"><CartIcon count={cartCount} /></Link>
            </Button>
            <Button asChild size="sm" className="ml-[10px] xl:ml-0 h-[35px] min-w-[100px] rounded-[6px] px-3">
              {account.data ? (
                <Link to="/perfil">
                  <ProfileIcon avatarDataUrl={avatarDataUrl} />
                  Olá, {account.data.account.name}
                </Link>
              ) : (
                <Link to="/entrar" search={{ retorno: '/' }}>
                  <HeaderIcon name="desktop-login" />
                  Entrar
                </Link>
              )}
            </Button>
          </div>
        </div>
      </div>

      <nav aria-label="Navegação mobile" className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[414px] pb-[env(safe-area-inset-bottom)] after:absolute after:inset-x-0 after:bottom-0 after:h-[env(safe-area-inset-bottom)] after:bg-surface md:hidden">
          <div className="relative aspect-[414/135] bg-[url('/icons/header/mobile-tab-background.svg')] bg-[length:100%_100%] bg-no-repeat">
            <Link to="/" activeOptions={{ exact: true, includeSearch: false }} aria-label="Início" className={`${mobileTab} ${focusRing} left-[11.11%]`}>
              <HeaderIcon name="mobile-home" />
            </Link>
            <Link to="/favoritos" className={`${mobileTab} ${focusRing} left-[28.5%]`} aria-label="Favoritos">
              <HeaderIcon name="mobile-heart" />
            </Link>
            <button type="button" className="pointer-events-none absolute left-1/2 top-[6.67%] aspect-square w-[15.7%] -translate-x-1/2 rounded-full" aria-label="Escanear" disabled>
              <HeaderIcon name="mobile-center" className="size-full" />
            </button>
            <Link to="/carrinho" className={`${mobileTab} ${focusRing} left-[72.95%]`} aria-label={cartLabel}>
              <CartIcon count={cartCount} mobile />
            </Link>
            {account.data ? (
              <Link to="/perfil" className={`${mobileTab} ${focusRing}`} style={{ left: '87.92%' }} aria-label="Meu perfil">
                <ProfileIcon avatarDataUrl={avatarDataUrl} />
              </Link>
            ) : (
              <Link to="/entrar" search={{ retorno: '/' }} className={`${mobileTab} ${focusRing}`} style={{ left: '87.92%' }} aria-label="Entrar na conta">
                <HeaderIcon name="mobile-profile" />
              </Link>
            )}
          </div>
        </nav>
    </header>
  );
}
