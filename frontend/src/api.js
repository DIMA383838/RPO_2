import axios from 'axios';

const API_URL = 'https://localhost:8888';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth (без /api/v1)
export const signUp = (username, password, isAdmin) => 
  api.post('/auth/sign-up', { username, password, is_admin: isAdmin });

export const signIn = (username, password) => 
  api.post('/auth/sign-in', { username, password });

// Keys (с /api/v1)
export const getKeys = () => api.get('/api/v1/keys');
export const createKey = (keyValue, keyType, description) => 
  api.post('/api/v1/keys', { value: keyValue, type: keyType, description });
export const updateKey = (id, keyValue, keyType, description) => 
  api.put(`/api/v1/keys/${id}`, { value: keyValue, type: keyType, description });
export const deleteKey = (id) => api.delete(`/api/v1/keys/${id}`);

// Cards (с /api/v1)
export const getCards = () => api.get('/api/v1/cards');
export const createCard = (cardNumber, balance, keyValue) => 
  api.post('/api/v1/cards', { number: cardNumber, balance, key_value: keyValue, is_blocked: false });
export const updateCard = (id, balance, isBlocked, ownerName, keyValue) => 
  api.put(`/api/v1/cards/${id}`, { balance, is_blocked: isBlocked, owner_name: ownerName, key_value: keyValue });
export const deleteCard = (id) => api.delete(`/api/v1/cards/${id}`);

// Terminals (с /api/v1)
export const getTerminals = () => api.get('/api/v1/terminals');
export const createTerminal = (serialNumber, address, name) => 
  api.post('/api/v1/terminals', { serial_number: serialNumber, address, name });
export const updateTerminal = (id, serialNumber, address, name) => 
  api.put(`/api/v1/terminals/${id}`, { serial_number: serialNumber, address, name });
export const deleteTerminal = (id) => api.delete(`/api/v1/terminals/${id}`);

// Transactions (с /api/v1)
export const authorizeTransaction = (cardNumber, price, terminalSerialNumber) => 
  api.post('/api/v1/terminal/auth', { card_number: cardNumber, price, terminal_serial_number: terminalSerialNumber });
export const createTransaction = (cardNumber, price, terminalSerialNumber, status) => 
  api.post('/api/v1/transactions', { card_number: cardNumber, price, terminal_serial_number: terminalSerialNumber, status });
export const getTransactions = () => api.get('/api/v1/transactions');
export const getTransactionById = (id) => api.get(`/api/v1/transactions/${id}`);
export const updateTransaction = (id, cardNumber, terminalSerialNumber, status) => 
  api.put(`/api/v1/transactions/${id}`, { card_number: cardNumber, terminal_serial_number: terminalSerialNumber, status });
export const deleteTransaction = (id) => api.delete(`/api/v1/transactions/${id}`);

export default api;
