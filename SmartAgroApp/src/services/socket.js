import { io } from 'socket.io-client';
import { API_BASE_URL } from '@env';

// Strip '/api' from the base URL to connect to the root server
const SOCKET_URL = (API_BASE_URL || 'http://10.10.5.12:5000/api').replace('/api', '');

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect() {
    if (this.socket) return;

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelay: 2000,
    });

    // Keep-alive ping to prevent Render from sleeping
    setInterval(() => {
      if (this.socket && this.socket.connected) {
        this.socket.emit('ping');
        console.log('[Socket] Keep-alive ping sent');
      }
    }, 120000); // Every 2 minutes

    this.socket.on('connect', () => {
      console.log('✅ Connected to Socket.IO server:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from Socket.IO server');
    });

    this.socket.on('dataUpdated', (data) => {
      console.log(`[Socket] dataUpdated event received for collection: ${data.collection}`);
      const callback = this.listeners.get(data.collection);
      if (callback) {
        callback(data);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  subscribe(collectionName, callback) {
    this.listeners.set(collectionName, callback);
    if (!this.socket) {
      this.connect();
    }
  }

  unsubscribe(collectionName) {
    this.listeners.delete(collectionName);
  }
}

const socketService = new SocketService();
export default socketService;
