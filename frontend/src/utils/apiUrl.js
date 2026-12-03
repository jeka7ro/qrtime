export const getApiUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.localhost') || window.location.port === '5188';
    if (!isLocal) {
      if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('127.0.0.1')) {
        return envUrl;
      }
      return window.location.origin;
    }
    return envUrl || `${window.location.protocol}//${hostname}:5001`;
  }
  return envUrl || 'http://localhost:5001';
};

export const getAuthHeaders = (extraHeaders = {}) => {
  const headers = { 'Content-Type': 'application/json', ...extraHeaders };
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token && token !== 'null' && token !== 'undefined') {
      headers['Authorization'] = `Bearer ${token}`;
    }
  } catch (e) {}
  return headers;
};

export const apiUrl = (endpoint = '') => {
  const base = getApiUrl();
  if (!endpoint) return base;
  return `${base}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
};
