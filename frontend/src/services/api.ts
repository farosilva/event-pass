import axios from 'axios';
import { toast } from 'react-toastify';

if (!import.meta.env.VITE_API_URL) {
    throw new Error('VITE_API_URL environment variable is definition required');
}

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            // Dispatch a custom event instead of hardcoding a redirect.
            // This allows the App or a dedicated component/hook to handle the logout/redirect.
            window.dispatchEvent(new CustomEvent('unauthorized'));
        }
        return Promise.reject(error);
    }
);
