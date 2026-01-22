import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
});

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
}

export function getStoredToken() {
  return localStorage.getItem('auth_token');
}

export function storeToken(token: string) {
  localStorage.setItem('auth_token', token);
  setAuthToken(token);
}

export function clearToken() {
  localStorage.removeItem('auth_token');
  setAuthToken(null);
}
