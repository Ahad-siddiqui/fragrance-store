// Socket.IO server configuration — namespaces attached in src/sockets/index.ts.
import type { Server as HttpServer } from 'http';
import { Server } from 'socket.io';

export function createSocketServer(httpServer: HttpServer) {
  return new Server(httpServer, {
    cors: { origin: process.env.ALLOWED_ORIGINS?.split(',') },
  });
}
