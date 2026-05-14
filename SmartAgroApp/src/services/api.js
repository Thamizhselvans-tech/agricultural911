import axios from 'axios';
import { API_BASE_URL } from '@env';

// Using Computer's LAN IP so physical phones can reach the Node.js backend
const BASE_URL = API_BASE_URL || 'http://10.10.3.140:5000/api';


const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Pragma: 'no-cache',
    Expires: 0,
  },
});

// Request interceptor - Adding logs for debugging
api.interceptors.request.use(
  config => {
    console.log(`[API REQUEST] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`, config.data || '');
    return config;
  },
  error => {
    console.error('[API REQUEST ERROR]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Adding logs for debugging
api.interceptors.response.use(
  response => {
    console.log(`[API RESPONSE] ${response.config.url} - Status: ${response.status}`);
    return response.data;
  },
  error => {
    console.error(`[API ERROR] ${error.config?.url}:`, error.message);
    if (error.response) {
      console.error('[API ERROR DATA]', error.response.data);
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  },
);

// Land API
export const landAPI = {
  getBySurvey: surveyNumber =>
    api.get(`/land/survey/${surveyNumber}`),
  getAll: () => api.get('/land'),
  create: data => api.post('/land', data),
  update: (id, data) => api.put(`/land/${id}`, data),
  delete: id => api.delete(`/land/${id}`),
};

// Worker API
export const workerAPI = {
  getAll: () => api.get('/workers'),
  getById: id => api.get(`/workers/${id}`),
  create: data => api.post('/workers', data),
  update: (id, data) => api.put(`/workers/${id}`, data),
  markAttendance: (id, data) => api.post(`/workers/${id}/attendance`, data),
  delete: id => api.delete(`/workers/${id}`),
  getSummary: () => api.get('/workers/summary'),
};

// Crop API
export const cropAPI = {
  getAll: () => api.get('/crops'),
  getById: id => api.get(`/crops/${id}`),
  create: data => api.post('/crops', data),
  update: (id, data) => api.put(`/crops/${id}`, data),
  updateScheduleItem: (cropId, scheduleId, data) =>
    api.patch(`/crops/${cropId}/schedule/${scheduleId}`, data),
  uploadPhoto: (cropId, formData) =>
    api.post(`/crops/${cropId}/upload-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: id => api.delete(`/crops/${id}`),
  getSupportedCrops: () => api.get('/crops/supported'),
};

// Expense API
export const expenseAPI = {
  getAll: params => api.get('/expenses', {params}),
  getSummary: params => api.get('/expenses/summary', {params}),
  create: data => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: id => api.delete(`/expenses/${id}`),
};

export default api;
