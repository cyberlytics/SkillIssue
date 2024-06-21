import React, { useEffect, useState } from 'react';
import Aim from './Aim.jsx'

const Game = ({ socket, lobbyId }) => {
    const [gameState, setGameState] = useState(null); // State to hold the game state

    useEffect(() => {
        // Set up event listeners for game events
        socket.on('gameState', (state) => {
            setGameState(state);
        });

        // Clean up event listeners on unmount
        return () => {
            socket.off('gameState');
        };
    }, [socket]);

    return (
        <div>
            <h1>Game Lobby: {lobbyId}</h1>
            <div>
                <Aim socket={socket} lobbyId={lobbyId} />
            </div>
        </div>
    );
};

export default Game;
