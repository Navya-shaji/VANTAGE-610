import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const eventService = {
  getAll: () => api.get('/events'),
  getById: (id: string) => api.get(`/events/${id}`),
  investigate: (id: string) => api.post(`/events/${id}/investigate`),
  review: (id: string, data: any) => api.patch(`/events/${id}/review`, data),
};

export const droneService = {
  getAll: () => api.get('/drone'),
  startMission: (zone: string, eventId: string) => api.post('/drone/mission', { zone, eventId }),
};

export const briefingService = {
  getLatest: () => api.get('/briefing/latest'),
  generate: () => api.post('/briefing/generate'),
};

export default api;
