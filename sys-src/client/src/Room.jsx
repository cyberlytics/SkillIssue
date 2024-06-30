import React, { useEffect, useState } from 'react';
import './Room.css';

const Room = ({ socket, lobbyId, startGame }) => {
    const [clients, setClients] = useState([]); // State to hold the list of connected clients
    const [targetSize, setTargetSize] = useState(30); // State to hold the target size

    useEffect(() => {
        socket.on('updateClients', (clients) => {
            setClients(clients);
        });

        // Request the current list of clients when the component mounts
        socket.emit('getClients', lobbyId);

        // Clean up event listeners on unmount
        return () => {
            socket.off('updateClients');
        };
    }, [socket, lobbyId]);

    const handleStartGame = () => {
        if (clients.length === 2) {
            console.log(('Received target:', targetSize));
            socket.emit('startGame', { lobbyId, targetSize });
        } else {
            console.log('Need 2 players to start the game');
        }
    };

    const handleTargetSizeChange = (e) => {
        const value = Number(e.target.value);
        if (value >= 10 && value <= 50) {
            setTargetSize(value);
        }
    };

    return (
        <div>
            <h1 id='roomId'>Room: {lobbyId}</h1>
            <h2>Connected Clients:</h2>
            <ul>
                {clients.map((client, index) => (
                    <li key={index}>{client}</li>
                ))}
            </ul>
            {clients.length < 2 ? (
                <p>Waiting for another player to join...</p>
            ) : (
                <div>
                    <div>
                        <label htmlFor="targetSize">Target Size (px):</label>
                        <input
                            type="number"
                            id="targetSize"
                            value={targetSize}
                            min="10"
                            max="50"
                            onChange={handleTargetSizeChange}
                        />
                    </div>
                    <button onClick={handleStartGame}>Start Game</button>
                </div>
            )}
        </div>
    );
};

export default Room;
