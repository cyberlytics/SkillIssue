import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import setupSocket from './socketManager.js';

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

app.use(cors());
app.use(express.json());
app.use("/record", records);

// start the Express server
app.listen(PORT, () => {
    console.log(`Server listening at http://localhost:${PORT}`);
});
