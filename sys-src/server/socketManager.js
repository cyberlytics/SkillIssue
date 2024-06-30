const setupSocket = (io) => {
  const lobbies = {};
  const lobbyPatterns = {};

  const updateClients = (lobbyId) => {
    if (lobbies[lobbyId]) {
      const clients = lobbies[lobbyId].map((socketId) => io.sockets.sockets.get(socketId).id);
      io.to(lobbyId).emit('updateClients', clients);
    }
  };

  const startGame = (lobbyId, targetSize) => {
    const gameState = { status: 'started', players: lobbies[lobbyId], targetSize };
    io.to(lobbyId).emit('gameState', gameState);
    console.log('Emitting gameState with target size:', targetSize);
  };

  const generateRandomPositions = (maxTargetCount) => {
    const positions = [];
    const max1 = 875;
    const max2 = 575;
    for (let i = 0; i < maxTargetCount; i++) {
      const number1 = Math.floor(Math.random() * max1);
      const number2 = Math.floor(Math.random() * max2);
      positions.push({ number1, number2 });
    }
    return positions;
  };

  io.on('connection', (socket) => {
    console.log('A user connected', socket.id);

    socket.on('createLobby', (lobbyId) => {
      if (!lobbies[lobbyId]) {
        lobbies[lobbyId] = [socket.id];
        socket.join(lobbyId);
        console.log(`Lobby created with ID: ${lobbyId}`);
        socket.emit('lobbyCreated', lobbyId);
        updateClients(lobbyId);
      } else {
        console.log(`Lobby ID ${lobbyId} already exists`);
      }
    });

    socket.on('joinLobby', (lobbyId) => {
      const lobby = lobbies[lobbyId];
      if (lobby && lobby.length < 2) {
        lobby.push(socket.id);
        socket.join(lobbyId);
        console.log(`User ${socket.id} joined lobby ${lobbyId}`);
        io.to(lobbyId).emit('lobbyJoined', lobbyId);
        updateClients(lobbyId);
      } else if (!lobby) {
        console.log(`Lobby ID ${lobbyId} does not exist`);
      } else {
        socket.emit('lobbyFull', lobbyId);
      }
    });

    socket.on('getClients', (lobbyId) => {
      updateClients(lobbyId);
    });

    socket.on('getPattern', (lobbyId) => {
      io.to(lobbyId).emit('setPattern', lobbyPatterns[lobbyId]);
    });

    socket.on('getTargetSize', (lobbyId, targetSize) => {
      io.to(lobbyId).emit('setTargetSize', targetSize);
    });

    socket.on('startGame', ({ lobbyId, targetSize }) => {
      if (lobbies[lobbyId] && lobbies[lobbyId].length === 2) {
        if (!lobbyPatterns[lobbyId]) {
          const positions = generateRandomPositions(10);
          lobbyPatterns[lobbyId] = positions;
        }
        startGame(lobbyId, targetSize);
        console.log('Game started with target size:', targetSize);
      } else {
        console.log(`Cannot start game in lobby ${lobbyId} - not exactly 2 players`);
      }
    });

    socket.on('disconnect', () => {
      console.log('A user disconnected', socket.id);
      // Clean up the lobby if a user disconnects
      for (const [lobbyId, players] of Object.entries(lobbies)) {
        const index = players.indexOf(socket.id);
        if (index !== -1) {
          players.splice(index, 1);
          socket.leave(lobbyId);
          if (players.length === 0) {
            delete lobbies[lobbyId];
            console.log(`Lobby ${lobbyId} deleted`);
          } else {
            updateClients(lobbyId);
          }
        }
      }
    });

    socket.on('sendWinner', (lobbyId, socketId) => {
      io.to(lobbyId).emit('giveWin', socketId);
      console.log(` ${socketId} won`);
    });
  });
};

export default setupSocket;
