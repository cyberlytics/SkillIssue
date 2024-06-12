import { expect } from 'chai';
import { Server } from 'socket.io';
import Client from 'socket.io-client';
import setupSocket from '../socketManager.js';
import http from 'http';

describe('Socket.IO Server', () => {
  let io, serverSocket, clientSocket;

  before((done) => {
    const httpServer = http.createServer();
    io = new Server(httpServer);
    setupSocket(io);

    httpServer.listen(() => {
      const port = httpServer.address().port;
      clientSocket = new Client(`http://localhost:${port}`);
      io.on('connection', (socket) => {
        serverSocket = socket;
      });
      clientSocket.on('connect', done);
    });
  });

  after(() => {
    io.close();
    clientSocket.close();
  });

  it('should communicate', (done) => {
    clientSocket.once('updateClients', (clients) => {
      expect(clients).to.be.an('array');
      done();
    });
    serverSocket.emit('updateClients', []);
  });

  it('should join a lobby', (done) => {
    clientSocket.emit('createLobby', 'lobby1');
    clientSocket.once('lobbyCreated', (lobbyId) => {
      expect(lobbyId).to.equal('lobby1');
      done();
    });
  });
});
