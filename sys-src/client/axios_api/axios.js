// src/axiosInstance.js

import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://13.51.6.203/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
