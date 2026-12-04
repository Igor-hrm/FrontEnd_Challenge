import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Nft } from '@/api/nfts';

export function NftGallery({ nft }: { nft: Nft }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const images = nft.gallery?.length ? nft.gallery : [nft.imageUrl];
  return <section aria-label="Galeria do NFT" className="grid min-w-0 gap-4 md:grid-cols-[72px_1fr] xl:grid-cols-[100px_1fr] xl:gap-7">
    <div className="order-2 flex justify-center gap-3 md:order-1 md:flex-col md:justify-start">
      {images.map((src, index) => <button key={index} type="button" aria-label={`Ver imagem ${index + 1}`} aria-pressed={active === index} onClick={() => { setActive(index); setZoom(false); }} className="size-12 overflow-hidden rounded-lg border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary md:size-[72px] xl:size-[100px]"><img src={src} alt="" className="size-full object-cover" /></button>)}
    </div>
    <div className="relative order-1 self-start overflow-hidden rounded-3xl md:order-2 md:rounded-md md:bg-surface md:p-4">
      <div className="overflow-hidden rounded-3xl"><img src={images[active]} alt={`Arte de ${nft.name}, imagem ${active + 1}`} width={404} height={404} className={`aspect-square w-full object-cover motion-safe:transition-transform ${zoom ? 'scale-150' : ''}`} /></div>
      <Button variant="ghost" size="icon" className="absolute right-2 top-2" aria-label={zoom ? 'Reduzir imagem' : 'Ampliar imagem'} aria-pressed={zoom} onClick={() => setZoom(!zoom)}><img src="/icons/nft/zoom.svg" alt="" /></Button>
    </div>
  </section>;
}
