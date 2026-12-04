import { Catalog } from '@/components/catalog/catalog';
import { HomeHero } from '@/components/home/home-hero';
import { HomeHighlights } from '@/components/home/home-highlights';

export function HomePage() {
  return (
    <div className="mx-auto w-full max-w-[1264px] px-6 pb-6 pt-4 md:px-8 md:pt-8">
      <div className="grid gap-4 md:gap-16 xl:gap-24">
        <HomeHero />
        <Catalog />
      </div>
      <div className="mt-10 md:mt-16 xl:mt-24">
        <HomeHighlights />
      </div>
    </div>
  );
}
