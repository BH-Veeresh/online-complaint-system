import axios from 'axios';
import { mockApiAdapter } from './mockApiAdapter';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  ...(USE_MOCK_API ? { adapter: mockApiAdapter } : {}),
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('gp_token');
  if (token) {
    config.headers = config.headers || {};
    if (typeof config.headers.set === 'function') {
      config.headers.set('Authorization', `Bearer ${token}`);
    } else {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const reqUrl = error.config?.url || '';
      const currentPath = window.location.pathname;
      if (
        !reqUrl.includes('/auth/') &&
        !currentPath.includes('/login') &&
        !currentPath.includes('/register')
      ) {
        localStorage.removeItem('gp_token');
        localStorage.removeItem('gp_user');
        window.dispatchEvent(new Event('gp-unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export async function fetchProtectedPhotoUrl(filename) {
  if (filename.startsWith('data:') || filename.startsWith('http://') || filename.startsWith('https://')) {
    return filename;
  }
  const response = await apiClient.get(`/files/${encodeURIComponent(filename)}`, {
    responseType: 'blob',
  });
  return URL.createObjectURL(response.data);
}

export default apiClient;
