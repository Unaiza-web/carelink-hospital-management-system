import { io } from 'socket.io-client'

let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io(import.meta.env.VITE_API_URL);
  }
  return socket;
};

export const joinRoom = (room) => {
  if (socket) socket.emit('join_room', room);
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;