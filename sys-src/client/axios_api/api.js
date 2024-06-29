// src/api/userApi.js

import axiosInstance from './axiosInstance.js';


////////////////////////////////////////////////// USERS //////////////////////////////////////////////////


// Get all users
export const getAllUsers = async () => {
  try {
    const response = await axiosInstance.get('/users');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

// Get user by ID
export const getUserById = async (id) => {
  try {
    const response = await axiosInstance.get(`/users/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    throw error;
  }
};

// Create a new user
export const createUser = async (user) => {
  try {
    const response = await axiosInstance.post('/users', user);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

// Delete a user
export const deleteUser = async (id) => {
  try {
    const response = await axiosInstance.delete(`/users/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

// Update a user
export const updateUser = async (id, updates) => {
  try {
    const response = await axiosInstance.patch(`/users/${id}`, updates);
    return response.data;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};



////////////////////////////////////////////////// RANKING //////////////////////////////////////////////////

// Get all ranks
export const getAllRanks = async () => {
  try {
    const response = await axiosInstance.get('/ranks');
    return response.data;
  } catch (error) {
    console.error('Error fetching ranks:', error);
    throw error;
  }
};

// Get paginated ranks (page=0 -> top 10 players; page=1 -> [11,20] players; ...)
export const getPaginatedRanks = async (page= 0, ranksPerPage=10) => {
  try {
    const response = await axiosInstance.get('/ranks', {
      params: { 
        p: page
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching ranks:', error);
    throw error;
  }
};

// Get rank for a specific player
export const getRankForPlayer = async (userId) => {
  try {
    const response = await axiosInstance.get(`/ranks/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching rank for player:', error);
    throw error;
  }
};

// Create new rank
export const createRank = async (rankData) => {
  try {
    const response = await axiosInstance.post('/ranks', rankData);
    return response.data;
  } catch (error) {
    console.error('Error creating new rank:', error);
    throw error;
  }
};

// Update rank
export const updateRank = async (rankId, updateData) => {
  try {
    const response = await axiosInstance.patch(`/ranks/${rankId}`, updateData);
    return response.data;
  } catch (error) {
    console.error('Error updating rank:', error);
    throw error;
  }
};


////////////////////////////////////////////////// PERSONAL HISTORY //////////////////////////////////////////////////

// Get personal history for a specific player
export const getPersonalHistoryForPlayer = async (userId) => {
  try {
    const response = await axiosInstance.get(`/history/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching personal history for player:', error);
    throw error;
  }
};

// Get personal history for a specific player and game setting
export const getPersonalHistoryForPlayerAndSetting = async (userId, settingsId) => {
  try {
    const response = await axiosInstance.get(`/history/${userId}/${settingsId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching personal history for player and game setting:', error);
    throw error;
  }
};

// Create new personal history
export const createPersonalHistory = async (historyData) => {
  try {
    const response = await axiosInstance.post('/history', historyData);
    return response.data;
  } catch (error) {
    console.error('Error creating new personal history:', error);
    throw error;
  }
};

// Delete oldest history
export const deleteOldestHistory = async (historyId) => {
  try {
    const response = await axiosInstance.delete(`/history/${historyId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting oldest history:', error);
    throw error;
  }
};

////////////////////////////////////////////////// GAME_SETTINGS //////////////////////////////////////////////////

// Get game settings by ID
export const getGameSettingsById = async (settingsId) => {
  try {
    const response = await axiosInstance.get(`/settings/${settingsId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching game settings:', error);
    throw error;
  }
};