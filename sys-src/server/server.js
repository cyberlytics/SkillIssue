import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import setupSocket from './socketManager.js'; // Adjust the path if needed

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

// Setup socket management
setupSocket(io);

const PORT = process.env.PORT || 5050;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
