import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const AgentService = {
  financial: async (query: string) => {
    const response = await api.post('/financial/analyze', { user_query: query });
    return response.data;
  },
  market: async (query: string) => {
    // Market agent expects { query: string }
    const response = await api.post('/market/analyze', { query });
    return response.data;
  },
  research: async (query: string) => {
    const response = await api.post('/research/analyze', { query });
    return response.data;
  },
  patent: async (query: string) => {
    const response = await api.post('/patent/search', { user_query: query });
    return response.data;
  },
  existingWork: async (query: string) => {
    const response = await api.post('/existing/discover', { user_query: query });
    return response.data;
  },
  bom: async (query: string) => {
    const response = await api.post('/procurement/analyze', { product_query: query });
    return response.data;
  },
  timeline: async (query: string) => {
    const response = await api.post('/timeline/analyze', { query });
    return response.data;
  },
  certificate: async (query: string) => {
    const response = await api.post('/certificate/analyze', { technology: query });
    return response.data;
  },
  forecast: async (query: string, fields: string[] = []) => {
    const response = await api.post('/api/forecasting/run', { query, fields });
    return response.data;
  }
};
