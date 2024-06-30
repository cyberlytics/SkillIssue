// Erste Seite / Home für die Erstellung eines Users
import React, { useState } from 'react';
import { createUser } from '../axios_api/api';
import './Home.css';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [alias, setAlias] = useState('');
  const [color, setColor] = useState('#000000');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userData = {
      alias,
      region: "Europe", // PLatzhalter für zukünftige Pläne mit Region Filter des Ranking Leaderboards
      ip: '127.0.0.1', // Platzhalter, falls wir Token/Ip später realisieren wollen
      color,
    };

    try {
      const newUser = await createUser(userData);
      console.log('User created:', newUser);
    } catch (error) {
      console.error('Error creating user:', error);
    }

    navigate('/lobbies')
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Welcome to the Game</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="alias">Name:</label>
          <input
            type="text"
            id="alias"
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="color">Favorite Color:</label>
          <input
            type="color"
            id="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>
        <button type="submit">Submit</button>
      </form>
    </div>
  );
};

export default Home;
