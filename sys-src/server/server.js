import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import setupSocket from './socketManager.js';
import cors from "cors";
import records from "./routes/record.js";

const PORT = process.env.PORT || 5050;
const app = express();
app.use(cors());
app.use(express.json());
app.use("/record", records);


const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

// Setup socket management
setupSocket(io);
  

// start the Express server
server.listen(PORT, () => {
    console.log(`Server listening at http://localhost:${PORT}`);
});
