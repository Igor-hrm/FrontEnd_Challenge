import { useRef, useState, type PointerEvent } from 'react';
import { Button } from '@/components/ui/button';
import type { Nft } from '@/api/nfts';

export function NftGallery({ nft }: { nft: Nft }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const images = nft.gallery?.length ? nft.gallery : [nft.imageUrl];

  function startPan(event: PointerEvent<HTMLDivElement>) {
    if (!zoom || event.target instanceof HTMLButtonElement) return;
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, originX: pan.x, originY: pan.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePan(event: PointerEvent<HTMLDivElement>) {
    const currentDrag = drag.current;
    if (!zoom || !currentDrag || currentDrag.pointerId !== event.pointerId) return;

    const maxX = event.currentTarget.clientWidth * 0.25;
    const maxY = event.currentTarget.clientHeight * 0.25;
    const x = currentDrag.originX + event.clientX - currentDrag.startX;
    const y = currentDrag.originY + event.clientY - currentDrag.startY;
    setPan({ x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) });
  }

  function finishPan(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  }

  function toggleZoom() {
    setZoom(current => !current);
    setPan({ x: 0, y: 0 });
  }

  return <section aria-label="Galeria do NFT" className="grid min-w-0 gap-4 md:grid-cols-[72px_1fr] xl:grid-cols-[100px_1fr] xl:gap-7">
    <div className="order-2 flex justify-center gap-3 md:order-1 md:flex-col md:justify-start">
      {images.map((src, index) => <button key={index} type="button" aria-label={`Ver imagem ${index + 1}`} aria-pressed={active === index} onClick={() => { setActive(index); setZoom(false); setPan({ x: 0, y: 0 }); }} className="size-12 overflow-hidden rounded-lg border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary md:size-[72px] xl:size-[100px]"><img src={src} alt="" className="size-full object-cover" /></button>)}
    </div>
    <div className="relative order-1 self-start overflow-hidden rounded-3xl md:order-2 md:rounded-md md:bg-surface md:p-4">
      <div
        className={`aspect-square overflow-hidden rounded-3xl ${zoom ? 'touch-none cursor-grab active:cursor-grabbing' : ''}`}
        aria-label={zoom ? 'Imagem ampliada. Arraste para explorar outras áreas.' : undefined}
        onPointerDown={startPan}
        onPointerMove={movePan}
        onPointerUp={finishPan}
        onPointerCancel={finishPan}
      >
        <img
          src={images[active]}
          alt={`Arte de ${nft.name}, imagem ${active + 1}`}
          width={404}
          height={404}
          draggable={false}
          className="size-full object-cover motion-safe:transition-transform motion-reduce:transition-none"
          style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom ? 1.5 : 1})` }}
        />
      </div>
      <Button variant="ghost" size="icon" className="absolute right-2 top-2" aria-label={zoom ? 'Reduzir imagem' : 'Ampliar imagem'} aria-pressed={zoom} onClick={toggleZoom}><img src="/icons/nft/zoom.svg" alt="" /></Button>
    </div>
  </section>;
}
