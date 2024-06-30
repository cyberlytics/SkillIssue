import React, { useEffect, useState, useRef } from "react"
import { io } from 'socket.io-client'
import { getAllRanks, getAllUsers } from '../axios_api/api';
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
  const [rankings, setRankings] = useState([]); // State to hold the fetched users
  const modalRef = useRef(null); //Reference to track the modals visibility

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
      const [ranksData, usersData] = await Promise.all([getAllRanks(), getAllUsers()]);

      // Create a map of user IDs to user details
      const usersMap = new Map(usersData.map(user => [user._id, user]));

      // Combine rankings with user details
      const combinedData = ranksData.map(rank => ({
        _id: rank._id,
        place: rank.place,
        region: rank.users_region,
        games: rank.games,
        winrate: rank.winrate,
        alias: usersMap.get(rank.users_id)?.alias || 'Unknown'
      }));

      setRankings(combinedData);
      modalRef.current.showModal();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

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
        <dialog ref={modalRef} className="ranking-modal">
          <h2>Ranking</h2>
          <div className="usersContainer">
            {rankings.map(user => (
              <div key={user._id} className="userRanking">
                <span>{user.place}</span>
                <span>{user.alias}</span>
                <span>{user.region}</span>
                <span>{user.games}</span>
                <span>{user.winrate}</span>
              </div>
            ))}
          </div>
          <button onClick={() => modalRef.current.close()}>Close</button>
        </dialog>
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
