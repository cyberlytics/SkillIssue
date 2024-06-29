import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import setupSocket from './socketManager.js';

const PORT = process.env.NODE_ENV === 'production' ? (process.env.PORT || 80) : 5050;
const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

// Setup socket management
setupSocket(io);

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
