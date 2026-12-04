import { NftGallery } from '@/components/nft-detail/nft-gallery';
import { RelatedNfts } from '@/components/nft-detail/related-nfts';
import { NftPurchase } from '@/components/nft-detail/nft-purchase';
import { NftInformation } from '@/components/nft-detail/nft-information';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { isAxiosError } from 'axios';
import { getNft } from '@/api/nfts';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Container } from '@/components/layout/container';
import { useMinimumVisibleLoading } from '@/hooks/use-minimum-visible-loading';
import { PageMessage } from './page-message';
import { MobilePageHeader } from '@/components/layout/mobile-page-header';

export function NftDetailPage() {
  const { id } = useParams({ from: '/mercado/nfts/$id' });
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['nft', id],
    queryFn: ({ signal }) => getNft(id, signal),
    retry: (count, failure) => count < 1 && (!isAxiosError(failure) || failure.response?.status !== 404),
  });
  const showLoadingSkeleton = useMinimumVisibleLoading(isPending);

  if (isPending || showLoadingSkeleton) {
    return (
      <Container aria-busy="true" role="status" className="grid max-w-[1264px] gap-y-6 px-7 pt-8 pb-8 md:px-8 xl:pb-6">
        <MobilePageHeader title="Detalhes do NFT" className="md:hidden" />
        <span className="sr-only">Carregando detalhes do NFT</span>
        <div aria-hidden="true" className={`grid gap-y-6 ${showLoadingSkeleton ? '' : 'invisible'}`}>
          <div className="grid gap-y-3">
            <Skeleton className="hidden h-4 w-32 md:block" />
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-[573px_minmax(0,1fr)] xl:gap-8">
              <Skeleton className="aspect-square w-full rounded-2xl xl:aspect-auto xl:h-[448px]" />
              <div className="grid content-start gap-3 rounded-2xl bg-surface p-5">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-7 w-2/3" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-12 w-3/4" />
              </div>
            </div>
          </div>
          <section aria-label="Carregando descrição" className="grid gap-4 xl:h-[340px]">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-20 w-full" />
          </section>
          <section aria-label="Carregando itens da coleção" className="grid content-start gap-6 xl:h-[407px]">
            <Skeleton className="h-7 w-56" />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
              {[0, 1, 2, 3, 4].map((item) => <div key={item} className="grid content-start gap-3"><Skeleton className="aspect-square w-full rounded-lg" /><Skeleton className="h-4 w-4/5" /><Skeleton className="h-4 w-2/5" /></div>)}
            </div>
          </section>
        </div>
      </Container>
    );
  }

  if (!data) {
    const missing = isAxiosError(error) && error.response?.status === 404;
    return (
      <PageMessage title={missing ? 'NFT não encontrado' : 'Não foi possível carregar o NFT'}>
        {missing
          ? <Link to="/" hash="catalogo" className="text-primary underline">Voltar ao catálogo</Link>
          : <Button type="button" onClick={() => void refetch()}>Tentar novamente</Button>}
      </PageMessage>
    );
  }

  return (
    <Container key={id} className="grid max-w-[1264px] gap-y-6 px-7 pt-8 pb-8 md:px-8 xl:pb-6">
      <MobilePageHeader title="Detalhes do NFT" className="md:hidden" />
      <div className="grid gap-y-3">
        <nav aria-label="Caminho da página" className="hidden md:block"><ol className="flex items-center gap-2 text-body-14-bold-16"><li><Link to="/" className="text-foreground hover:text-primary">Início</Link></li><li aria-hidden="true">/</li><li><Link to="/mercado" className="text-foreground hover:text-primary">Mercado</Link></li></ol></nav>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-[573px_minmax(0,1fr)] xl:gap-8">
          <NftGallery key={data.id} nft={data} />
          <NftPurchase key={data.id} nft={data} />
        </div>
      </div>
      <NftInformation nft={data} />
      <RelatedNfts nft={data} />
    </Container>
  );
}
