import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

/**
 * Extracts a readable error message from an Axios error response.
 */
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message === 'Network Error') {
    return 'Unable to connect to the server. Make sure the backend API is running.';
  }
  return error?.message || fallback;
};

/**
 * Extracts field-level validation errors ({ fieldName: message }) from an API error response.
 */
export const getApiFieldErrors = (error) => {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) {
    return {};
  }
  return errors.reduce((acc, item) => {
    if (item?.field && item?.message && !acc[item.field]) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
};

export const authApi = {
  register: async (payload) => {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  login: async (payload) => {
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },

  logout: async () => {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },

  getMe: async () => {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },
};

export const studentApi = {
  getAll: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== 'All' && value != null)
    );
    const { data } = await apiClient.get('/students', { params: cleanParams });
    return data;
  },

  getById: async (id) => {
    const { data } = await apiClient.get(`/students/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await apiClient.post('/students', payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await apiClient.put(`/students/${id}`, payload);
    return data;
  },

  remove: async (id) => {
    const { data } = await apiClient.delete(`/students/${id}`);
    return data;
  },
};

export const dashboardApi = {
  getStats: async () => {
    const { data } = await apiClient.get('/dashboard/stats');
    return data;
  },
};

export default apiClient;
