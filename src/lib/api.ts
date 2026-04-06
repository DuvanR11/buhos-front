import axios from 'axios';
import Cookies from 'js-cookie';

export const api = axios.create({
  // URL de tu backend en NestJS
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000', 
});

// Interceptor para inyectar el token en cada petición
api.interceptors.request.use((config) => {
  const token = Cookies.get('buhos_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores globalmente (ej. Token expirado)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('buhos_token');
      Cookies.remove('buhos_user');
      // Redirigir al login si el token expira
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);