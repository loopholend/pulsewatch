/**
 * Resolve API base URL across local Vite proxy, Docker Nginx proxy, and standalone static hosting.
 * Accepts relative paths ('/api'), full URLs ('https://example.com/api'), or bare hostnames ('example.onrender.com').
 */
export function getApiBaseUrl() {
    const raw = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
    if (!raw) {
        return '/api';
    }
    const withProtocol = /^https?:\/\//i.test(raw) || raw.startsWith('/') ? raw : `https://${raw}`;
    return withProtocol.endsWith('/api') ? withProtocol : `${withProtocol}/api`;
}

/**
 * Resolve the backend origin without '/api' suffix for public endpoints (/public/status, /public/badge).
 */
export function getBackendOrigin() {
    const apiBase = getApiBaseUrl();
    return apiBase === '/api' ? '' : apiBase.replace(/\/api$/, '');
}
