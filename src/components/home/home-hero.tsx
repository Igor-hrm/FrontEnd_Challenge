import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const slides = [
  { id: 'emerald', src: '/nfts/emerald.png', alt: 'Retrato de macaco com óculos e jaqueta verde' },
  { id: 'sage', src: '/nfts/sage.png', alt: 'Retrato de macaco com chapéu verde e moletom lilás' },
  { id: 'golden', src: '/nfts/golden.png', alt: 'Retrato de macaco com fones verdes' },
];
const rotationInterval = 5_000;

export function HomeHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const pointerStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const activeSlide = slides[activeIndex];
  const nextSlide = slides[(activeIndex + 1) % slides.length];

  useEffect(() => {
    if (isInteracting) return;
    const timer = window.setTimeout(
      () => setActiveIndex((index) => (index + 1) % slides.length),
      rotationInterval,
    );
    return () => window.clearTimeout(timer);
  }, [activeIndex, isInteracting]);

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    pointerStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setIsInteracting(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>, shouldChangeSlide: boolean) {
    const start = pointerStart.current;
    if (!start || start.id !== event.pointerId) return;

    pointerStart.current = null;
    setIsInteracting(false);

    if (!shouldChangeSlide) return;
    const distanceX = event.clientX - start.x;
    const distanceY = event.clientY - start.y;
    if (Math.abs(distanceX) < 48 || Math.abs(distanceX) <= Math.abs(distanceY)) return;

    setActiveIndex(index => (index + (distanceX < 0 ? 1 : slides.length - 1)) % slides.length);
  }

  return (
    <section
      aria-labelledby="hero-title"
      className="group relative isolate grid grid-cols-[1fr_minmax(0,41%)] items-center gap-3 overflow-hidden rounded-[24px] bg-gradient-to-br from-surface-dark via-[#2F1D15] to-surface px-4 pb-8 pt-3 md:gap-10 md:overflow-visible md:rounded-none md:bg-none md:p-0 xl:grid-cols-[1fr_450px] xl:pl-10"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 md:hidden">
        <span className="absolute -left-16 -top-14 size-60 rounded-full bg-primary-light/20" />
        <span className="absolute -bottom-20 left-[20%] size-56 rounded-full bg-primary/15" />
        <span className="absolute -bottom-24 -right-24 size-60 rounded-full bg-ink/30" />
      </div>
      <div className="min-w-0 md:pb-8">
        <p className="text-caption-12-regular-16 tracking-widest text-copy-secondary md:text-body-14-regular-22">Bem-vindo à Kurio</p>
        <h1 id="hero-title" className="mt-2 text-body-large-18-bold-24 uppercase sm:text-heading-26-bold md:text-display-32-bold xl:mt-3 xl:max-w-[37.5rem] xl:text-display-43-bold">
          <span className="md:hidden">Seja dono da cultura digital</span>
          <span className="hidden md:inline">Seja dono do futuro <span className="xl:block">da arte digital</span></span>
        </h1>
        <p className="mt-2 max-w-[34rem] text-caption-12-regular-18 text-copy-secondary md:mt-3 md:text-body-14-regular-24">
          Descubra NFTs selecionados de criadores do mundo todo.
          <span className="hidden md:inline"> Colecione arte digital rara, apoie artistas e tenha uma parte da cultura na internet.</span>
        </p>
        <Button asChild size="sm" className="mt-3 h-auto bg-transparent p-0 text-primary hover:bg-transparent hover:text-primary-light md:mt-6 md:h-10 md:bg-primary md:px-5 md:text-ink md:hover:bg-primary-light md:hover:text-ink">
          <a href="#catalogo">
            Explorar <ArrowRight size={16} aria-hidden="true" className="md:hidden" />
          </a>
        </Button>
      </div>

      <div
        className="relative self-start touch-pan-y md:self-center"
        role="group"
        aria-label="Destaques. Deslize para trocar a imagem."
        onPointerDown={startSwipe}
        onPointerUp={event => finishSwipe(event, true)}
        onPointerCancel={event => finishSwipe(event, false)}
      >
        <img
          src={activeSlide.src}
          alt={activeSlide.alt}
          width={250}
          height={250}
          fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
          className="interactive-media-scale aspect-square w-full rounded-2xl object-cover md:rounded-[20px]"
        />
        <img
          src={nextSlide.src}
          alt=""
          width={60}
          height={60}
          className="interactive-media-scale absolute -bottom-2 left-3 aspect-square w-[42%] max-w-[60px] rounded-xl border border-copy-secondary/35 object-cover md:hidden"
        />
      </div>

      <div role="group" aria-label="Imagens em destaque" className="absolute inset-x-0 bottom-1 flex justify-center md:bottom-0 md:justify-start md:pl-[44%]">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Mostrar destaque ${index + 1}`}
            aria-pressed={index === activeIndex}
            className="group grid size-7 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setActiveIndex(index)}
          >
            <span className="size-1.5 rounded-full bg-copy-secondary/50 group-aria-pressed:bg-primary" />
          </button>
        ))}
      </div>
    </section>
  );
}
