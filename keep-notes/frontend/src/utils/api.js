import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/signin';
      toast.error('Session expired. Please sign in again.');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (userData) => api.post('/auth/signup', userData),
  signin: (credentials) => api.post('/auth/signin', credentials),
  getProfile: () => api.get('/auth/profile'),
};

export const notesAPI = {
  getNotes: () => api.get('/todos'),
  createNote: (noteData) => api.post('/todos', noteData),
  getNote: (id) => api.get(`/todos/${id}`),
  updateNote: (id, updates) => api.put(`/todos/${id}`, updates),
  toggleNote: (id) => api.patch(`/todos/${id}/toggle`),
  deleteNote: (id) => api.delete(`/todos/${id}`),
};

export default api;