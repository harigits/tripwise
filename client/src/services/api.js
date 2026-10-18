import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

// ── Destinations ──
export const searchDestinations = async (params) => {
  const response = await api.get('/destinations', { params });
  return response.data;
};

export const getDestinationDetails = async (xid) => {
  const response = await api.get(`/destinations/${xid}`);
  return response.data;
};

// ── Itinerary ──
export const getItinerary = async () => {
  const response = await api.get('/itinerary');
  return response.data;
};

export const addToItinerary = async (destination) => {
  const response = await api.post('/itinerary', destination);
  return response.data;
};

export const removeFromItinerary = async (xid) => {
  const response = await api.delete(`/itinerary/${xid}`);
  return response.data;
};

export const updateItineraryNotes = async (xid, notes) => {
  const response = await api.patch(`/itinerary/${xid}`, { notes });
  return response.data;
};

// ── Weather ──
export const getWeather = async (lat, lon) => {
  const response = await api.get('/weather', { params: { lat, lon } });
  return response.data;
};

export default api;
