import { expect } from 'chai';
import { Server } from 'socket.io';
import Client from 'socket.io-client';
import setupSocket from '../socketManager.js';
import http from 'http';

describe('Socket.IO Server', () => {
  let io, httpServer, httpServerAddr;
  let clientSocket1, clientSocket2;

  before((done) => {
    httpServer = http.createServer();
    io = new Server(httpServer);
    setupSocket(io);

    httpServer.listen(() => {
      httpServerAddr = httpServer.address();
      done();
    });
  });

  after(() => {
    io.close();
    httpServer.close();
  });

  beforeEach((done) => {
    clientSocket1 = new Client(`http://localhost:${httpServerAddr.port}`);
    clientSocket1.on('connect', done);
  });

  afterEach(() => {
    if (clientSocket1.connected) clientSocket1.disconnect();
    if (clientSocket2 && clientSocket2.connected) clientSocket2.disconnect();
  });

  it('should communicate', (done) => {
    clientSocket1.once('updateClients', (clients) => {
      expect(clients).to.be.an('array');
      done();
    });
    io.emit('updateClients', []);
  });

  it('should create and join a lobby', (done) => {
    clientSocket1.emit('createLobby', 'lobby1');
    clientSocket1.once('lobbyCreated', (lobbyId) => {
      expect(lobbyId).to.equal('lobby1');
      clientSocket1.emit('getClients', 'lobby1');
      clientSocket1.once('updateClients', (clients) => {
        expect(clients).to.include(clientSocket1.id);
        done();
      });
    });
  });

  it('should start a game with 2 players', (done) => {
    clientSocket1.emit('createLobby', 'lobby3');
    clientSocket1.once('lobbyCreated', () => {
      clientSocket2 = new Client(`http://localhost:${httpServerAddr.port}`);
      clientSocket2.on('connect', () => {
        clientSocket2.emit('joinLobby', 'lobby3');
        clientSocket2.once('lobbyJoined', () => {
          clientSocket1.emit('startGame', 'lobby3');
          clientSocket1.once('gameState', (gameState) => {
            expect(gameState.status).to.equal('started');
            expect(gameState.players).to.include(clientSocket1.id);
            expect(gameState.players).to.include(clientSocket2.id);
            done();
          });
        });
      });
    });
  });

  it('should handle disconnection and update clients', (done) => {
    clientSocket1.emit('createLobby', 'lobby4');
    clientSocket1.once('lobbyCreated', () => {
      clientSocket2 = new Client(`http://localhost:${httpServerAddr.port}`);
      clientSocket2.on('connect', () => {
        clientSocket2.emit('joinLobby', 'lobby4');
        clientSocket2.once('lobbyJoined', () => {
          clientSocket2.disconnect();
          setTimeout(() => {
            clientSocket1.once('updateClients', (clients) => {
              expect(clients).to.not.include(clientSocket2.id);
              done();
            });
            io.to('lobby4').emit('updateClients', ['lobby4']);
          }, 100);
        });
      });
    });
  });

  it('should send the winner', (done) => {
    clientSocket1.emit('createLobby', 'lobby5');
    clientSocket1.once('lobbyCreated', () => {
      clientSocket2 = new Client(`http://localhost:${httpServerAddr.port}`);
      clientSocket2.on('connect', () => {
        clientSocket2.emit('joinLobby', 'lobby5');
        clientSocket2.once('lobbyJoined', () => {
          clientSocket1.emit('sendWinner', 'lobby5', clientSocket1.id);
          clientSocket2.once('giveWin', (socketId) => {
            expect(socketId).to.equal(clientSocket1.id);
            done();
          });
        });
      });
    });
  });
});
