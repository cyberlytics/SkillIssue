// src/api/userApi.js

import axiosInstance from '/axios';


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

////////////////////////////////////////////////// RANKING //////////////////////////////////////////////////
////////////////////////////////////////////////// PERSONAL HISTORY //////////////////////////////////////////////////
////////////////////////////////////////////////// GAME_SETTINGS //////////////////////////////////////////////////