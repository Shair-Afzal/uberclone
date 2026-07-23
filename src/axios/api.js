import axios from 'axios';
import { BASE_URL } from '../config/baseUrl';
// import { store } from '../redux/store';


const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let token = null;

export const setAuthToken = (newToken) => {
    token = newToken;
};

api.interceptors.request.use((config) => {
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
