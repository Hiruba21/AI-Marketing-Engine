import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Brand API
export const brandApi = {
  list: () => apiClient.get('/brand'),
  get: (id: number) => apiClient.get(`/brand/${id}`),
  create: (data: any) => apiClient.post('/brand', data),
  update: (id: number, data: any) => apiClient.put(`/brand/${id}`, data),
  delete: (id: number) => apiClient.delete(`/brand/${id}`),
  validate: (id: number) => apiClient.post(`/brand/${id}/validate`),
};

// Content API
export const contentApi = {
  generate: (data: any) => apiClient.post('/content/generate', data),
  list: () => apiClient.get('/content'),
  refine: (data: any) => apiClient.post('/content/refine', data),
};

// Ads API
export const adsApi = {
  generate: (data: any) => apiClient.post('/ads/generate', data),
  list: () => apiClient.get('/ads'),
  updateStatus: (data: any) => apiClient.post('/ads/status', data),
};

// Sentiment API
export const sentimentApi = {
  analyse: (data: any) => apiClient.post('/sentiment/analyse', data),
};

// Calendar API
export const calendarApi = {
  getEntries: (brandId: number) => apiClient.get(`/calendar/entries/${brandId}`),
  create: (data: any) => apiClient.post('/calendar/entries', data),
  update: (id: number, data: any) => apiClient.put(`/calendar/entries/${id}`, data),
  delete: (id: number) => apiClient.delete(`/calendar/entries/${id}`),
};

// Repurpose API
export const repurposeApi = {
  repurpose: (data: any) => apiClient.post('/repurpose', data),
};
