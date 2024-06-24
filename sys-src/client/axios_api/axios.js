// src/axiosInstance.js

import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5050/record',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
