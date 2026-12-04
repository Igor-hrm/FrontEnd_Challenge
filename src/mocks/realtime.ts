import { toSocketIo } from '@mswjs/socket.io-binding';
import { ws } from 'msw';
import { publishNextMockNftUpdate } from './catalog';

const socketUrl = new URL('/api/socket.io', window.location.href);
socketUrl.protocol = socketUrl.protocol === 'https:' ? 'wss:' : 'ws:';

const catalogSocket = ws.link(socketUrl.toString());

export const realtimeHandlers = [
  catalogSocket.addEventListener('connection', (connection) => {
    const socket = toSocketIo(connection);
    let initialUpdate: ReturnType<typeof setTimeout> | undefined;
    let updateInterval: ReturnType<typeof setInterval> | undefined;

    function publishUpdate() {
      socket.client.emit('nft.updated', publishNextMockNftUpdate());
    }

    function startUpdates() {
      if (updateInterval) return;
      initialUpdate = setTimeout(publishUpdate, 5_000);
      updateInterval = setInterval(publishUpdate, 15_000);
    }

    function stopUpdates() {
      if (initialUpdate) clearTimeout(initialUpdate);
      if (updateInterval) clearInterval(updateInterval);
    }

    socket.client.on('catalog.subscribe', startUpdates);
    connection.client.addEventListener('close', stopUpdates);
  }),
];
