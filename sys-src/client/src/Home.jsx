import React, { useState } from 'react';
import { createUser } from '../axios_api/api';
import './Home.css';

const HomePage = () => {
  const [alias, setAlias] = useState('');
  const [color, setColor] = useState('#000000');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userData = {
      alias,
      color,
      ip_address: '127.0.0.1', // Placeholder, replace with actual IP address if needed
      token: 'some-token',     // Placeholder, replace with actual token if needed
      region: 'some-region',   // Placeholder, replace with actual region if needed
    };

    try {
      const newUser = await createUser(userData);
      console.log('User created:', newUser);
    } catch (error) {
      console.error('Error creating user:', error);
    }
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

export default HomePage;
