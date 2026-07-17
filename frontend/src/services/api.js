import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchDirectory = async () => {
  const response = await api.get('/directory');
  return response.data;
};

export const proxyRequest = async (endpoint, method = 'GET', data = null, headers = {}) => {
  const response = await api.post('/proxy', { endpoint, method, data, headers });
  return response.data;
};

// Favorites
export const fetchFavorites = async () => {
  const response = await api.get('/favorites');
  return response.data;
};

export const saveFavorite = async (apiDetails) => {
  const response = await api.post('/favorites', apiDetails);
  return response.data;
};

export const deleteFavorite = async (endpoint) => {
  const response = await api.delete('/favorites', { data: { endpoint } });
  return response.data;
};

// History
export const fetchHistory = async () => {
  const response = await api.get('/history');
  return response.data;
};

export const logHistory = async (apiDetails) => {
  const response = await api.post('/history', apiDetails);
  return response.data;
};

// Notes
export const fetchNote = async (endpoint) => {
  const response = await api.get(`/notes?endpoint=${encodeURIComponent(endpoint)}`);
  return response.data;
};

export const saveNote = async (endpoint, noteText) => {
  const response = await api.post('/notes', { apiEndpoint: endpoint, noteText });
  return response.data;
};

export default api;
