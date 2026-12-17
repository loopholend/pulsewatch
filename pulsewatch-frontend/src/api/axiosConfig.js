import axios from 'axios';
import { getApiBaseUrl } from './apiBase';

const getAuthToken = () => localStorage.getItem('token');

export const api = axios.create({
    // Use relative path so this works with Vite dev proxy AND Nginx reverse proxy in Docker.
    // Fallback to the env var for standalone static deployments (e.g., Render Static Site).
    baseURL: getApiBaseUrl(),
});

// Request interceptor: attach Bearer token to every request
api.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor: redirect to login on 401 (expired/missing token)
// This ensures silent 401 failures are caught and the user is redirected.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isAuthRequest = error.config?.url?.includes('/auth/');
        if (error.response && error.response.status === 401 && !isAuthRequest) {
            // Clear ALL stale auth data (must match AuthContext.logout())
            localStorage.removeItem('token');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userRole');
            localStorage.removeItem('displayName');
            // Only redirect if not already on login/landing/oauth callback page
            const currentPath = window.location.pathname;
            if (currentPath !== '/' && currentPath !== '/login' && !currentPath.startsWith('/oauth2/')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);
