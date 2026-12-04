import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { isEthPrice } from '@/api/catalog-search';
import type { CartLine } from '@/api/marketplace';
import type { Nft, NftListResponse, NftUpdatedEvent } from '@/api/nfts';

const latestVersionByNft = new Map<string, number>();

function isValidUpdate(event: NftUpdatedEvent) {
  return event.resource === 'nft'
    && event.id === `nft:${event.nftId}:${event.version}`
    && Number.isSafeInteger(event.version)
    && event.version > 0
    && isEthPrice(event.priceEth)
    && Number.isSafeInteger(event.availableQuantity)
    && event.availableQuantity >= 0;
}

function applyNftUpdate(nft: Nft, event: NftUpdatedEvent): Nft {
  if (nft.id !== event.nftId) return nft;
  return {
    ...nft,
    editions: nft.editions.map((edition) => edition.id === event.editionId
      ? { ...edition, priceEth: event.priceEth, availableQuantity: event.availableQuantity }
      : edition),
  };
}

export function useCatalogRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = io(import.meta.env.VITE_REALTIME_URL || window.location.origin, {
      path: '/api/socket.io',
      transports: ['websocket'],
      autoConnect: false,
      reconnection: true,
    });

    function handleNftUpdate(event: NftUpdatedEvent) {
      if (!isValidUpdate(event)) return;
      if (event.version <= (latestVersionByNft.get(event.nftId) ?? 0)) return;
      latestVersionByNft.set(event.nftId, event.version);

      queryClient.setQueriesData<NftListResponse>({ queryKey: ['nfts'] }, (current) => current && ({
        ...current,
        items: current.items.map((nft) => applyNftUpdate(nft, event)),
      }));
      queryClient.setQueryData<Nft>(['nft', event.nftId], (current) => current && applyNftUpdate(current, event));
      queryClient.setQueriesData<Nft[]>({ queryKey: ['favorites'] }, (current) => current?.map((nft) => applyNftUpdate(nft, event)));
      queryClient.setQueriesData<CartLine[]>({ queryKey: ['cart'] }, (current) => current?.map((line) => ({
        ...line,
        nft: applyNftUpdate(line.nft, event),
        edition: line.edition.id === event.editionId
          ? { ...line.edition, priceEth: event.priceEth, availableQuantity: event.availableQuantity }
          : line.edition,
      })));

      void queryClient.invalidateQueries({ queryKey: ['nfts'] });
      void queryClient.invalidateQueries({ queryKey: ['nft', event.nftId], exact: true });
      void queryClient.invalidateQueries({ queryKey: ['favorites'] });
      void queryClient.invalidateQueries({ queryKey: ['cart'] });
      void queryClient.invalidateQueries({ queryKey: ['cart-summary'] });
      void queryClient.invalidateQueries({ queryKey: ['offers'] });
    }

    function subscribeToCatalog() {
      socket.emit('catalog.subscribe');
      // Recover changes missed while disconnected from the authoritative REST API.
      for (const key of ['nfts', 'nft', 'favorites', 'cart', 'cart-summary', 'offers']) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
    }

    socket.on('connect', subscribeToCatalog);
    socket.on('nft.updated', handleNftUpdate);
    socket.connect();

    return () => {
      socket.off('connect', subscribeToCatalog);
      socket.off('nft.updated', handleNftUpdate);
      socket.disconnect();
    };
  }, [queryClient]);
}
