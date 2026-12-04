import type { Nft, NftEdition } from '@/api/nfts';
import { catalogMaxPages, catalogPageSize, ethToWei } from '@/api/catalog-search';

const artwork = {
  emerald: '/nfts/emerald.png',
  sage: '/nfts/sage.png',
  ivory: '/nfts/ivory.png',
  golden: '/nfts/golden.png',
};

function standardEdition(priceEth: string, availableQuantity: number, compareAtPriceEth?: string): NftEdition {
  if (compareAtPriceEth) {
    const price = ethToWei(priceEth);
    const compareAtPrice = ethToWei(compareAtPriceEth);

    if (compareAtPrice <= price || (compareAtPrice - price) * 100n > compareAtPrice * 40n) {
      throw new Error('O preço de comparação deve ser maior e limitar o desconto a 40%.');
    }
  }

  return {
    id: 'standard',
    name: 'Padrão',
    priceEth,
    availableQuantity,
    ...(compareAtPriceEth ? { compareAtPriceEth } : {}),
  };
}

const initialNfts: Nft[] = [
  {
    id: 'emerald-ape-042',
    name: 'Emerald Ape #042',
    collection: 'Kurio Apes',
    category: 'Arte digital',
    network: 'Ethereum',
    newRelease: true,
    trending: true,
    rare: true,
    imageUrl: artwork.emerald,
    editions: [
      { ...standardEdition('1.19', 8), name: '1/10' },
      { id: 'early-access', name: '1/10', priceEth: '1.39', availableQuantity: 4 },
      { id: 'limited', name: '1/50', priceEth: '1.49', availableQuantity: 2 },
      { id: 'open', name: 'ABERTA', priceEth: '1.19', availableQuantity: 8 },
    ],
  },
  {
    id: 'sage-nomad-009',
    name: 'Sage Nomad #009',
    collection: 'Nomads',
    category: 'Colecionáveis',
    network: 'Ethereum',
    trending: true,
    imageUrl: artwork.sage,
    editions: [standardEdition('1.69', 12)],
  },
  {
    id: 'neon-vessel-552',
    name: 'Neon Vessel #552',
    collection: 'Vessels',
    category: 'Arte digital',
    network: 'Polygon',
    newRelease: true,
    rare: true,
    imageUrl: artwork.ivory,
    editions: [standardEdition('1.99', 5, '2.29')],
  },
  {
    id: 'cosmic-bloom-118',
    name: 'Cosmic Bloom #118',
    collection: 'Nomads',
    category: 'Arte digital',
    network: 'Solana',
    imageUrl: artwork.sage,
    editions: [standardEdition('1.29', 11)],
  },
  {
    id: 'violet-nomad-314',
    name: 'Violet Nomad #314',
    collection: 'Nomads',
    category: 'Colecionáveis',
    network: 'Polygon',
    imageUrl: artwork.sage,
    editions: [standardEdition('1.39', 3)],
  },
  {
    id: 'ivory-baron-088',
    name: 'Ivory Baron #088',
    collection: 'Vessels',
    category: 'Colecionáveis',
    network: 'Ethereum',
    trending: true,
    imageUrl: artwork.ivory,
    editions: [standardEdition('1.79', 6)],
  },
  {
    id: 'golden-beat-207',
    name: 'Golden Beat #207',
    collection: 'Golden Frequencies',
    category: 'Música',
    network: 'Polygon',
    newRelease: true,
    imageUrl: artwork.golden,
    editions: [standardEdition('0.99', 9, '1.10')],
  },
  {
    id: 'golden-signal-160',
    name: 'Golden Signal #160',
    collection: 'Golden Frequencies',
    category: 'Música',
    network: 'Solana',
    trending: true,
    imageUrl: artwork.golden,
    editions: [standardEdition('0.39', 4)],
  },
  {
    id: 'emerald-echo-071',
    name: 'Emerald Echo #071',
    collection: 'Series Apes',
    category: 'Colecionáveis',
    network: 'Ethereum',
    imageUrl: artwork.emerald,
    editions: [standardEdition('0.84', 7, '1.05')],
  },
  {
    id: 'sage-drift-263',
    name: 'Sage Drift #263',
    collection: 'Nomads',
    category: 'Arte digital',
    network: 'Solana',
    imageUrl: artwork.sage,
    editions: [standardEdition('1.05', 0)],
  },
  {
    id: 'ivory-orbit-426',
    name: 'Ivory Orbit #426',
    collection: 'Vessels',
    category: 'Colecionáveis',
    network: 'Polygon',
    imageUrl: artwork.ivory,
    editions: [standardEdition('1.55', 2)],
  },
  {
    id: 'golden-tempo-703',
    name: 'Golden Tempo #703',
    collection: 'Golden Frequencies',
    category: 'Música',
    network: 'Ethereum',
    imageUrl: artwork.golden,
    editions: [standardEdition('0.59', 8, '0.98')],
  },
];

const additionalNfts: Array<{
  id: string;
  name: string;
  collection: string;
  category: string;
  network: string;
  priceEth: string;
  compareAtPriceEth?: string;
  availableQuantity: number;
  artwork: keyof typeof artwork;
  newRelease?: boolean;
  trending?: boolean;
  rare?: boolean;
}> = [
  { id: 'aria-lens-011', name: 'Aria Lens #011', collection: 'Luz & Forma', category: 'Fotografia', network: 'Ethereum', priceEth: '0.02', compareAtPriceEth: '0.03', availableQuantity: 8, artwork: 'ivory', newRelease: true },
  { id: 'still-water-024', name: 'Still Water #024', collection: 'Luz & Forma', category: 'Fotografia', network: 'Polygon', priceEth: '0.42', availableQuantity: 5, artwork: 'sage', trending: true },
  { id: 'afterglow-035', name: 'Afterglow #035', collection: 'Luz & Forma', category: 'Fotografia', network: 'Solana', priceEth: '1.12', availableQuantity: 3, artwork: 'golden', rare: true },
  { id: 'form-3d-041', name: 'Form 3D #041', collection: 'Soft Shapes', category: 'Arte 3D', network: 'Ethereum', priceEth: '0.78', availableQuantity: 6, artwork: 'emerald', newRelease: true },
  { id: 'orbit-room-052', name: 'Orbit Room #052', collection: 'Soft Shapes', category: 'Arte 3D', network: 'Polygon', priceEth: '2.14', availableQuantity: 2, artwork: 'ivory', trending: true },
  { id: 'quiet-machine-063', name: 'Quiet Machine #063', collection: 'Soft Shapes', category: 'Arte 3D', network: 'Solana', priceEth: '3.05', compareAtPriceEth: '5.08', availableQuantity: 4, artwork: 'sage', rare: true },
  { id: 'pixel-garden-074', name: 'Pixel Garden #074', collection: 'Genera Studio', category: 'Generativa', network: 'Ethereum', priceEth: '0.33', availableQuantity: 10, artwork: 'golden', newRelease: true },
  { id: 'soft-signal-085', name: 'Soft Signal #085', collection: 'Genera Studio', category: 'Generativa', network: 'Polygon', priceEth: '0.91', availableQuantity: 6, artwork: 'emerald', trending: true },
  { id: 'color-field-096', name: 'Color Field #096', collection: 'Genera Studio', category: 'Generativa', network: 'Solana', priceEth: '1.67', availableQuantity: 1, artwork: 'ivory', rare: true },
  { id: 'quest-maker-107', name: 'Quest Maker #107', collection: 'Arcade Foundry', category: 'Jogos', network: 'Ethereum', priceEth: '0.64', availableQuantity: 7, artwork: 'sage', newRelease: true },
  { id: 'level-up-118', name: 'Level Up #118', collection: 'Arcade Foundry', category: 'Jogos', network: 'Polygon', priceEth: '1.38', availableQuantity: 3, artwork: 'golden', trending: true },
  { id: 'pixel-racer-129', name: 'Pixel Racer #129', collection: 'Arcade Foundry', category: 'Jogos', network: 'Solana', priceEth: '2.72', availableQuantity: 5, artwork: 'emerald', rare: true },
  { id: 'studio-pass-130', name: 'Studio Pass #130', collection: 'Kurio Passes', category: 'Assinaturas', network: 'Ethereum', priceEth: '4.25', availableQuantity: 9, artwork: 'ivory', newRelease: true },
  { id: 'inner-circle-141', name: 'Inner Circle #141', collection: 'Kurio Passes', category: 'Assinaturas', network: 'Polygon', priceEth: '5.10', availableQuantity: 2, artwork: 'golden', trending: true },
  { id: 'season-key-152', name: 'Season Key #152', collection: 'Kurio Passes', category: 'Assinaturas', network: 'Solana', priceEth: '6.44', availableQuantity: 4, artwork: 'sage', rare: true },
  { id: 'open-door-163', name: 'Open Door #163', collection: 'Useful Things', category: 'Utilidade', network: 'Ethereum', priceEth: '0.28', availableQuantity: 12, artwork: 'emerald', newRelease: true },
  { id: 'makers-key-174', name: 'Makers Key #174', collection: 'Useful Things', category: 'Utilidade', network: 'Polygon', priceEth: '1.08', availableQuantity: 5, artwork: 'ivory', trending: true },
  { id: 'bright-token-185', name: 'Bright Token #185', collection: 'Useful Things', category: 'Utilidade', network: 'Solana', priceEth: '12.30', availableQuantity: 1, artwork: 'golden', rare: true },
  { id: 'green-room-196', name: 'Green Room #196', collection: 'Series Apes', category: 'Arte digital', network: 'Polygon', priceEth: '0.73', availableQuantity: 6, artwork: 'emerald', newRelease: true },
  { id: 'golden-hour-207', name: 'Golden Hour #207', collection: 'Luz & Forma', category: 'Fotografia', network: 'Ethereum', priceEth: '1.86', availableQuantity: 2, artwork: 'golden', trending: true },
  { id: 'soft-sculpture-218', name: 'Soft Sculpture #218', collection: 'Soft Shapes', category: 'Arte 3D', network: 'Polygon', priceEth: '2.48', availableQuantity: 5, artwork: 'sage' },
  { id: 'abstract-loop-229', name: 'Abstract Loop #229', collection: 'Genera Studio', category: 'Generativa', network: 'Ethereum', priceEth: '0.56', compareAtPriceEth: '0.70', availableQuantity: 8, artwork: 'ivory', newRelease: true },
  { id: 'bonus-stage-230', name: 'Bonus Stage #230', collection: 'Arcade Foundry', category: 'Jogos', network: 'Polygon', priceEth: '3.22', availableQuantity: 3, artwork: 'golden', trending: true },
  { id: 'founder-pass-241', name: 'Founder Pass #241', collection: 'Kurio Passes', category: 'Assinaturas', network: 'Ethereum', priceEth: '7.85', availableQuantity: 1, artwork: 'emerald', rare: true },
  { id: 'daily-tool-252', name: 'Daily Tool #252', collection: 'Useful Things', category: 'Utilidade', network: 'Solana', priceEth: '0.47', availableQuantity: 11, artwork: 'sage', newRelease: true },
  { id: 'memory-box-263', name: 'Memory Box #263', collection: 'Series Apes', category: 'Colecionáveis', network: 'Ethereum', priceEth: '1.24', availableQuantity: 4, artwork: 'ivory', trending: true },
  { id: 'silver-frame-274', name: 'Silver Frame #274', collection: 'Vessels', category: 'Colecionáveis', network: 'Polygon', priceEth: '2.08', availableQuantity: 6, artwork: 'emerald' },
  { id: 'night-portrait-285', name: 'Night Portrait #285', collection: 'Luz & Forma', category: 'Fotografia', network: 'Solana', priceEth: '0.89', availableQuantity: 2, artwork: 'sage', rare: true },
  { id: 'future-form-296', name: 'Future Form #296', collection: 'Soft Shapes', category: 'Arte 3D', network: 'Ethereum', priceEth: '4.62', availableQuantity: 3, artwork: 'golden', newRelease: true },
  { id: 'neural-bloom-307', name: 'Neural Bloom #307', collection: 'Genera Studio', category: 'Generativa', network: 'Polygon', priceEth: '1.73', availableQuantity: 7, artwork: 'emerald', trending: true },
  { id: 'arcade-spirit-318', name: 'Arcade Spirit #318', collection: 'Arcade Foundry', category: 'Jogos', network: 'Ethereum', priceEth: '2.95', availableQuantity: 4, artwork: 'ivory', rare: true },
  { id: 'all-access-329', name: 'All Access #329', collection: 'Kurio Passes', category: 'Assinaturas', network: 'Solana', priceEth: '8.40', availableQuantity: 2, artwork: 'golden', newRelease: true },
  { id: 'utility-orb-330', name: 'Utility Orb #330', collection: 'Useful Things', category: 'Utilidade', network: 'Polygon', priceEth: '0.68', availableQuantity: 10, artwork: 'sage', trending: true },
];

const generatedNfts: Nft[] = additionalNfts.map(({ artwork: artworkName, priceEth, compareAtPriceEth, availableQuantity, ...nft }) => ({
  ...nft,
  imageUrl: artwork[artworkName],
  editions: [standardEdition(priceEth, availableQuantity, compareAtPriceEth)],
}));

const descriptionByCategory: Record<string, string> = {
  'Arte digital': 'Uma obra digital de composição autoral, com paleta expressiva e acabamento pensado para colecionadores.',
  'Colecionáveis': 'Uma peça de coleção que destaca identidade visual, procedência e uma edição limitada dentro do seu universo.',
  Música: 'Um item colecionável inspirado no universo sonoro da coleção, acompanhado por uma arte digital exclusiva.',
  Fotografia: 'Uma fotografia digital que reúne luz, cor e composição em uma edição preparada para colecionar.',
  'Arte 3D': 'Uma escultura digital com formas e volumes desenvolvidos para dar presença à coleção em qualquer galeria.',
  Generativa: 'Uma composição criada com padrões generativos, em que cores e formas dão a cada edição uma identidade própria.',
  Jogos: 'Um item digital do universo gamer, pensado para quem quer guardar um símbolo das suas aventuras favoritas.',
  Assinaturas: 'Um passe digital de acesso que conecta colecionadores às novidades e experiências da comunidade.',
  Utilidade: 'Um token funcional criado para oferecer acesso e utilidade dentro do ecossistema da coleção.',
};

const traitsByArtwork: Record<string, string[]> = {
  [artwork.emerald]: ['Óculos', 'Esmeralda'],
  [artwork.sage]: ['Chapéu', 'Sálvia'],
  [artwork.ivory]: ['Casaco', 'Marfim'],
  [artwork.golden]: ['Fones', 'Dourado'],
};

const mockReviewSummaries: NonNullable<Nft['reviewSummaries']> = [
  { author: 'Marina C.', rating: 5, text: 'Arte linda e acabamento incrível. A coleção é muito consistente.', date: '12 de setembro' },
  { author: 'Rafael P.', rating: 5, text: 'Peça especial, metadados claros e compra simples.', date: '10 de setembro' },
  { author: 'João M.', rating: 4, text: 'Gostei bastante da arte e da procedência do NFT.', date: '8 de setembro' },
  { author: 'Camila R.', rating: 5, text: 'Os detalhes ficaram muito bonitos. Gostei das cores e da composição.', date: '14 de setembro' },
  { author: 'Lucas A.', rating: 4, text: 'Uma peça interessante, com uma apresentação bem cuidada.', date: '16 de setembro' },
  { author: 'Beatriz S.', rating: 5, text: 'A imagem tem bastante personalidade. Ficou ótima na minha coleção.', date: '18 de setembro' },
  { author: 'Pedro L.', rating: 3, text: 'Gostei da proposta, mas esperava um pouco mais de detalhes na descrição.', date: '20 de setembro' },
  { author: 'Ana F.', rating: 4, text: 'As informações são fáceis de entender e a arte corresponde à prévia.', date: '22 de setembro' },
  { author: 'Diego T.', rating: 5, text: 'Boa combinação de cores e acabamento caprichado.', date: '24 de setembro' },
  { author: 'Larissa G.', rating: 4, text: 'Gostei do estilo. Uma adição interessante para quem acompanha a coleção.', date: '26 de setembro' },
  { author: 'Bruno V.', rating: 3, text: 'A apresentação é boa. Seria legal conhecer mais sobre o processo criativo.', date: '28 de setembro' },
  { author: 'Sofia D.', rating: 5, text: 'Os pequenos detalhes fazem diferença. Gostei bastante do resultado.', date: '30 de setembro' },
];

function getReviews(nftId: string) {
  // A seleção permanece igual após refresh e não depende da ordem do catálogo.
  const seed = Array.from(nftId).reduce((value, character) => (value * 31 + character.charCodeAt(0)) >>> 0, 0);
  const minimumReviewCount = 3;
  const maximumReviewCount = mockReviewSummaries.length;
  const count = minimumReviewCount + seed % (maximumReviewCount - minimumReviewCount + 1);
  return Array.from({ length: count }, (_, index) => ({
    ...mockReviewSummaries[(seed + index) % mockReviewSummaries.length],
  }));
}

function getDescription(nft: Nft) {
  if (nft.id === 'emerald-ape-042') {
    return 'Um colecionável digital 1/50 finalizado à mão da coleção Kurio Editions, verificado na Ethereum.';
  }

  const artworkDescription = descriptionByCategory[nft.category] ?? 'Uma obra digital criada para quem valoriza arte e colecionáveis.';
  const editionDescription = nft.rare
    ? 'Esta peça rara tem disponibilidade reduzida.'
    : nft.newRelease
      ? 'Este lançamento chega agora à comunidade.'
      : nft.trending
        ? 'Uma edição em destaque entre os colecionadores.'
        : 'Uma edição selecionada para a comunidade de colecionadores.';

  return `${nft.name} faz parte de ${nft.collection}. ${artworkDescription} ${editionDescription} A obra está registrada na rede ${nft.network}, com procedência verificável e arte digital desbloqueável.`;
}

// Nine itens por página mantém o catálogo em cinco páginas, no máximo.
export const nfts: Nft[] = [...initialNfts, ...generatedNfts].map(nft => {
  const reviews = getReviews(nft.id);
  return {
  ...nft,
  gallery: Array.from({ length: 4 }, () => nft.imageUrl),
  description: getDescription(nft),
  tokenId: `#${(nft.id.split('-').slice(-1)[0] ?? '0').padStart(4, '0')}`,
  attributes: [...(traitsByArtwork[nft.imageUrl] ?? [nft.category]), ...(nft.rare ? ['Raro'] : [])],
  rating: (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1),
  reviewCount: reviews.length,
  contractAddress: '0x7A42...19E8',
  creator: 'Nova Sato',
  royaltyPercent: 5,
  collectionOrder: Number(nft.id.split('-').slice(-1)[0].replace(/\D/g, '')) || 0,
  reviewSummaries: reviews,
  };
});

if (nfts.length > catalogPageSize * catalogMaxPages) {
  throw new Error(`O catálogo de demonstração pode ter no máximo ${catalogMaxPages} páginas.`);
}
