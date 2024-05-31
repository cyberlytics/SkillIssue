import React, {useEffect} from "react"
import {io} from 'socket.io-client'

const socket = io('http://localhost:5050')

function Lobbies() {
    
    useEffect(() => {
        
        socket.on('connect', () => {
          console.log('Connected to server:', socket.id);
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

  return (
    <>
      <div>
        <h1>Create Room</h1>
      </div>
      <div>
        <h1>Join Room</h1>
      </div>
    </>
  )
}

export default Lobbies
