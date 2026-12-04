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
import { useDelayedLoading } from '@/hooks/use-delayed-loading';
import { PageMessage } from './page-message';

export function NftDetailPage() {
  const { id } = useParams({ from: '/nfts/$id' });
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['nft', id],
    queryFn: ({ signal }) => getNft(id, signal),
    retry: (count, failure) => count < 1 && (!isAxiosError(failure) || failure.response?.status !== 404),
  });
  const showLoadingSkeleton = useDelayedLoading(isPending);

  if (isPending) {
    return (
      <Container aria-busy="true" role="status" className="grid gap-6 py-8 md:grid-cols-2">
        <span className="sr-only">Carregando detalhes do NFT</span>
        <div aria-hidden="true" className={showLoadingSkeleton ? 'contents' : 'invisible contents'}>
          <Skeleton className="h-4 w-32 md:col-span-2" />
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="grid content-start gap-3 rounded-2xl bg-surface p-5">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <div className="grid gap-3">
              {[0, 1].map((edition) => (
                <div key={edition} className="grid gap-2 border-t border-border-soft pt-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-5 w-1/3" />
                </div>
              ))}
            </div>
          </div>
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
    <Container className="grid gap-6 py-8 md:grid-cols-2 xl:gap-8">
      <nav aria-label="Caminho da página" className="md:col-span-2"><ol className="flex items-center gap-2 text-body-14-bold-16"><li><Link to="/" className="text-foreground hover:text-primary">Início</Link></li><li aria-hidden="true">/</li><li><Link to="/mercado" className="text-foreground hover:text-primary">Mercado</Link></li></ol></nav>
      <NftGallery key={data.id} nft={data} />
      <NftPurchase key={data.id} nft={data} />
      <NftInformation nft={data} />
      <RelatedNfts nft={data} />
    </Container>
  );
}
