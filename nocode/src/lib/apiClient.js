import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const createClient = () => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => {
      const body = response.data;

      if (!body || typeof body !== 'object' || !('status' in body)) {
        return body;
      }

      if (body.status !== 'success') {
        return Promise.reject(new Error(body.message || '请求失败'));
      }

      return body;
    },
    (error) => {
      const message = error.response?.data?.message || error.message || '请求失败';
      return Promise.reject(new Error(message));
    }
  );

  return client;
};

export const apiClient = createClient();
