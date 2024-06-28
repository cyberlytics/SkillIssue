import React, { useEffect, useState } from 'react';
import './Room.css'

const Room = ({ socket, lobbyId, startGame }) => {
    const [clients, setClients] = useState([]); // State to hold the list of connected clients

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
            socket.emit('startGame', lobbyId);
        } else {
            console.log('Need 2 players to start the game');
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
                <button onClick={handleStartGame} >Start Game</button>
            )}
        </div>
    );
};

export default Room;
