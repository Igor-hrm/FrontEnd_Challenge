import { Catalog } from '@/components/catalog/catalog';
import { Container } from '@/components/layout/container';

export function MarketPage() {
  return (
    <Container className="grid gap-8 py-8 md:gap-10 md:py-10">
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">Mercado</h1>
        <p className="max-w-2xl text-copy-secondary">Explore os NFTs disponíveis, encontre novas coleções e refine sua busca.</p>
      </header>
      <Catalog route="/mercado" />
    </Container>
  );
}
