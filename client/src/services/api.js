import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Clean error message extraction across all API helpers
const extractErrorMessage = (error) =>
  error?.response?.data?.message ||
  (error?.code === 'ECONNABORTED'
    ? 'Request timed out. Please check your backend server.'
    : 'Unable to connect to the server. Make sure the backend is running on port 5000.');

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const enhanced = new Error(extractErrorMessage(error));
    enhanced.status = error?.response?.status;
    enhanced.raw = error;
    return Promise.reject(enhanced);
  }
);

export const expenseApi = {
  getAll: (params = {}) => api.get('/expenses', { params }).then((r) => r.data),
  create: (payload) => api.post('/expenses', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/expenses/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/expenses/${id}`).then((r) => r.data),
  getSummary: () => api.get('/expenses/summary').then((r) => r.data),
  getAiInsight: () => api.get('/expenses/ai-insight').then((r) => r.data),
  seedDemo: (force = false) => api.post(`/expenses/seed${force ? '?force=true' : ''}`).then((r) => r.data),
};

export const budgetApi = {
  get: () => api.get('/budget').then((r) => r.data),
  save: (monthlyBudget) => api.post('/budget', { monthlyBudget }).then((r) => r.data),
};

export default api;
