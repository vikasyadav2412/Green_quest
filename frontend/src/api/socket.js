import { io } from 'socket.io-client';

const url = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket;
let lastToken;

export function getSocket(token) {
  if (socket && lastToken === token) {
    return socket;
  }
  lastToken = token;
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
  }
  socket = io(url, {
    auth: token ? { token } : {},
    transports: ['websocket', 'polling'],
  });
  return socket;
}

export function disconnectSocket() {
  lastToken = undefined;
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}
