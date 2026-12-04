import { Link } from '@tanstack/react-router';
import { useAccount, useAccountActions, useFavorites, marketplaceErrorMessage } from '@/hooks/use-marketplace';
import { Container } from '@/components/layout/container';
import { Button } from '@/components/ui/button';
import { NftCard } from '@/components/catalog/nft-card';
import { NftCardSkeleton } from '@/components/catalog/nft-card-skeleton';
import { useMinimumVisibleLoading } from '@/hooks/use-minimum-visible-loading';
import { MobilePageHeader } from '@/components/layout/mobile-page-header';

export function FavoritesPage() {
  const account = useAccount();
  const favorites = useFavorites();
  const { logout } = useAccountActions();
  const showFavoritesSkeleton = useMinimumVisibleLoading(Boolean(account.data) && favorites.isPending);

  return (
    <Container className="grid gap-6 py-8 md:py-12">
      <div className="grid gap-0">
        <MobilePageHeader title="" showTitle={false} className="mb-0 md:hidden" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-caption-12-regular-16 text-copy-secondary">Sua coleção pessoal</p><h1 className="mt-1 text-heading-28-bold">Favoritos</h1></div>
          {account.data && <p className="text-caption-13-regular-16 text-copy-secondary">Conta de demonstração: {account.data.account.name}</p>}
        </div>
      </div>
      {!account.isSuccess && account.isPending && <p role="status" className="text-copy-secondary">Carregando…</p>}
      {account.isError && <p role="alert" className="text-copy-secondary">Não foi possível verificar o acesso.</p>}
      {account.isSuccess && !account.data && <div className="grid justify-items-start gap-3 rounded-md bg-surface p-5"><p>Entre em uma conta de demonstração para ver e salvar seus favoritos.</p><Button asChild><Link to="/entrar" search={{ retorno: '/favoritos' }}>Entrar</Link></Button></div>}
      {account.data && (favorites.isPending || showFavoritesSkeleton) && <div role="status" aria-label="Carregando favoritos" aria-busy="true" className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-8">{[0, 1, 2, 3].map((index) => <NftCardSkeleton key={index} />)}</div>}
      {account.data && favorites.isError && <div role="alert" className="grid justify-items-start gap-3"><p>{marketplaceErrorMessage(favorites.error, 'Não foi possível carregar seus favoritos.')}</p><Button type="button" variant="outline" onClick={() => void favorites.refetch({})}>Tentar novamente</Button></div>}
      {account.data && favorites.isSuccess && favorites.data.length === 0 && <div className="grid justify-items-start gap-3 rounded-md bg-surface p-5"><p>Você ainda não salvou NFTs.</p><Button asChild><Link to="/" search={{}}>Explorar catálogo</Link></Button></div>}
      {account.data && favorites.isSuccess && favorites.data.length > 0 && <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-8">{favorites.data.map((nft) => <li key={nft.id}><NftCard nft={nft} /></li>)}</ul>}
      {account.data && <Button type="button" variant="outline" className="justify-self-start" disabled={logout.isPending} onClick={() => logout.mutate()}>Sair da conta de demonstração</Button>}
      {logout.isError && <p role="alert">{marketplaceErrorMessage(logout.error, 'Não foi possível sair. Tente novamente.')}</p>}
    </Container>
  );
}
