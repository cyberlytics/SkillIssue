import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import setupSocket from './socketManager.js';
import cors from "cors";
import records from "./routes/record.js";

const PORT = process.env.NODE_ENV === 'production' ? (process.env.PORT || 80) : 5050;
const app = express();
app.use(cors());
app.use(express.json());
app.use(records);


const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

// Setup socket management
setupSocket(io);
  

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

export default app;