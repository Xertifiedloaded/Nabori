import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { app } from './app';
import { env } from './config/env';
import { prisma } from './core/prisma';
import { verifyAccessToken } from './core/tokens';

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: env.WEB_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  },
});
io.use((socket, next) => {
  try {
    const token =
      socket.handshake.auth.token ||
      socket.handshake.headers.authorization?.replace('Bearer ', '');
    if (!token) return next(new Error('Authentication required'));
    const payload = verifyAccessToken(token);
    socket.data.userId = payload.sub;
    socket.join(`user:${payload.sub}`);
    next();
  } catch {
    next(new Error('Invalid access token'));
  }
});
io.on('connection', (socket) => {
  socket.on('booking:join', (bookingId: string) =>
    socket.join(`booking:${bookingId}`),
  );
});

const start = async () => {
  await prisma.$connect();
  server.listen(env.PORT, () =>
    console.info(`Nabori API listening on port ${env.API_URL}`),
  );
};
start().catch((error) => {
  console.error(error);
  process.exit(1);
});

export { io };
