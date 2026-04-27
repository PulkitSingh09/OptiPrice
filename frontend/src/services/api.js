import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor to add JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const pricingApi = {
  login: (username, password) => {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    return api.post('/token', params);
  },
  priceFutures: (data) => api.post('/futures/price', data),
  calculateSwap: (data) => api.post('/swap/cashflow', data),
  calculateCDSRisk: (data) => api.post('/cds/risk', data),
  runSimulation: (data) => api.post('/simulation/run', data),
  calculateVaR: (returns) => api.post('/risk/var', { returns }),
  predictPrice: (data) => api.post('/ml/predict', null, { params: data }),
  getPayoff: (strike, premium, type) => api.get('/options/payoff', { params: { strike, premium, option_type: type } }),
  chat: (message) => api.post('/chat', null, { params: { message } }),
};

export default api;
