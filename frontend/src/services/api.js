import axios from 'axios';

const API_BASE_URL =
  (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
});

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (!error?.response) {
    return 'Unable to reach the server. Make sure the backend API is running.';
  }
  return fallback;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = error;
    normalizedError.friendlyMessage = extractErrorMessage(error);
    return Promise.reject(normalizedError);
  }
);

export default api;
export { API_BASE_URL };
