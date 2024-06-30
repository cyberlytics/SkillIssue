import React, { useEffect, useState } from "react"
import { io } from 'socket.io-client'
import { getAllUsers } from '../axios_api/api';
import Room from "./Room"
import Game from "./Game"
import './Lobbies.css'

const socket = io('http://13.51.6.203', {
  path: '/socket.io',
  transports: ['websocket', 'polling']
});

function Lobbies() {

  const [view, setView] = useState('lobby') // State to manage current view ("Lobby or Room")
  const [createLobbyId, setCreateLobbyId] = useState(""); // State to hold the lobby ID to be created
  const [joinLobbyId, setJoinLobbyId] = useState(""); // State to hold the lobby ID to join
  const [currentLobbyId, setCurrentLobbyId] = useState(""); // State to hold the current Id

  // Function to create a lobby with a specified ID
  const createLobby = () => {
    if (createLobbyId) {
      socket.emit('createLobby', createLobbyId);
    } else {
      console.log('Please enter a lobby ID to create');
    }
  };

  // Function to join a lobby with a specified ID
  const joinLobby = () => {
    if (joinLobbyId) {
      socket.emit('joinLobby', joinLobbyId);
    } else {
      console.log('Please enter a lobby ID to join');
    }
  };

  const showRankings = async () => {
    try {
      const Users = await getAllUsers();
      console.log("Getting users", Users)
    } catch (error) {
      console.log("Error:", error)
    }
  }
  useEffect(() => {

    socket.on('connect', () => {
      console.log('Connected to server');
    });

    socket.on('lobbyCreated', (id) => {
      console.log(`Lobby created with ID: ${id}`);
      setCurrentLobbyId(id);
      setView('room');
    });

    socket.on('lobbyJoined', (id) => {
      console.log(`Joined lobby with ID: ${id}`);
      setCurrentLobbyId(id);
      setView('room')
    });

    socket.on('gameState', (gameState) => {
      if (gameState.status === 'started') {
        setView('game'); // Switch to game view when the game starts
      }
    });

    socket.on('lobbyFull', (id) => {
      console.log(`Lobby ${id} is full`);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    // Clean up the socket connection when the component unmounts
    return () => {
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);


  return view === 'lobby' ? (
    <>
      <div>
        <button onClick={showRankings}>Ranking</button>
        <h2 className="lobbyHeadline">Create Room</h2>
        <input
          type="text"
          placeholder="Enter Lobby ID to create"
          value={createLobbyId}
          onChange={(e) => setCreateLobbyId(e.target.value)}
          id="createLobbyIdInput"
        />
        <button onClick={createLobby} id="createLobbyButton">Create Lobby</button>
      </div>
      <hr />
      <div>
        <h2 className="lobbyHeadline">Join Room</h2>
        <input
          type="text"
          placeholder="Enter Lobby ID to join"
          value={joinLobbyId}
          onChange={(e) => setJoinLobbyId(e.target.value)}
          id="joinLobbyIdInput"
        />
        <button onClick={joinLobby} id="joinLobbyButton">Join Lobby</button>
      </div>
    </>
  ) : view === 'room' ? (
    <Room socket={socket} lobbyId={currentLobbyId} />
  ) : (
    <Game socket={socket} lobbyId={currentLobbyId} />
  );
}

export default Lobbies
