import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const promos = [
  { title: 'Lançamentos gênesis de edição limitada', image: '/nfts/emerald.png', tab: 'new', description: 'Colecione edições escassas diretamente dos criadores antes da revelação pública.' },
  { title: 'Arte digital selecionada e muito mais', image: '/nfts/ivory.png', tab: 'trending', description: 'Explore novos artistas, coleções verificadas e obras digitais que definem a cultura.' },
] as const;

const articles = [
  {
    image: '/nfts/ivory.png',
    date: '12 de setembro',
    readingTime: 'Leitura de 6 min',
    title: 'Como funciona a propriedade de NFTs',
    description: 'Aprenda a colecionar, negociar e verificar ativos digitais.',
  },
  {
    image: '/nfts/emerald.png',
    date: '13 de setembro',
    readingTime: 'Leitura de 2 min',
    title: '10 artistas digitais para acompanhar',
    description: 'Conheça criadores que moldam a cultura digital.',
  },
  {
    image: '/nfts/sage.png',
    date: '15 de setembro',
    readingTime: 'Leitura de 3 min',
    title: 'Raridade, atributos e procedência',
    description: 'Entenda raridade, procedência, direitos autorais e utilidade.',
  },
  {
    image: '/nfts/golden.png',
    date: '15 de setembro',
    readingTime: 'Leitura de 2 min',
    title: 'Como proteger sua carteira',
    description: 'Proteja sua carteira, seus ativos e sua identidade.',
  },
];

export function HomeHighlights() {
  return (
    <div className="grid gap-10 md:gap-16 xl:gap-24">
      <section aria-label="Novidades do marketplace" className="grid gap-4 lg:grid-cols-2">
        {promos.map((promo) => (
          <article key={promo.tab} className="group grid min-h-[210px] grid-cols-[minmax(0,38%)_1fr] items-center overflow-hidden rounded-md bg-surface sm:min-h-[250px]">
            <img src={promo.image} alt="" width={250} height={250} className="interactive-media-scale h-full min-h-[210px] w-full object-cover sm:min-h-[250px]" loading="lazy" />
            <div className="grid justify-items-end gap-2 px-3 py-4 text-right sm:gap-3 sm:px-6 sm:py-8">
              <h2 className="text-body-14-bold-20 sm:text-body-large-18-bold-24">{promo.title}</h2>
              <p className="text-caption-12-regular-18 text-copy-secondary sm:text-body-14-regular-24">{promo.description}</p>
              <Button asChild size="sm" className="h-9 w-full max-w-[140px] rounded-[6px] px-2 sm:h-10 sm:px-4">
                <Link to="/" search={{ tab: promo.tab }} hash="catalogo">Explorar <ArrowRight size={16} aria-hidden="true" /></Link>
              </Button>
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="highlights-title" className="grid gap-6 md:gap-10">
        <header className="grid justify-items-center gap-3 text-center">
          <h2 id="highlights-title" className="text-heading-24-bold leading-[37px]">Diário da Cunhagem</h2>
          <p className="text-caption-12-regular-18 text-copy-secondary">Histórias, guias e insights para colecionadores sobre o universo da propriedade digital.</p>
        </header>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:max-w-[1144px] xl:grid-cols-4 xl:gap-6">
          {articles.map((article) => (
            <li key={article.title}>
              <article className="group h-full overflow-hidden rounded-md bg-surface">
                <div className="grid h-[220px] place-items-center overflow-hidden bg-canvas">
                  <img src={article.image} alt="" width={220} height={220} loading="lazy" className="interactive-media-scale size-[220px] max-w-full object-cover" />
                </div>
                <div className="grid content-start gap-2 px-4 pb-4 pt-3">
                  <p className="min-h-8 text-tiny-11-medium text-copy-secondary">{article.date}<span aria-hidden="true"> | </span><span className="sr-only"> · </span>{article.readingTime}</p>
                  <h3 className="min-h-[42px] text-body-14-bold-20">{article.title}</h3>
                  <p className="min-h-8 text-caption-12-regular-18 text-copy-secondary">{article.description}</p>
                  <span className="inline-flex items-center gap-1 text-caption-12-regular-16 text-primary">Ler mais <ArrowRight size={14} aria-hidden="true" className="interactive-media-scale" /></span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
