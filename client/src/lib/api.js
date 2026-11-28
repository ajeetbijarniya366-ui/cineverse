const rawBase = import.meta.env.VITE_API_URL || '/api';
const baseUrl = rawBase.endsWith('/api') ? rawBase : `${rawBase.replace(/\/$/, '')}/api`;

const isFormData = (value) => typeof FormData !== 'undefined' && value instanceof FormData;
const isRawBody = (value) =>
  (typeof Blob !== 'undefined' && value instanceof Blob) ||
  (typeof ArrayBuffer !== 'undefined' && value instanceof ArrayBuffer);

const request = async (method, url, { params, body, headers = {} } = {}) => {
  const token = localStorage.getItem('cineverse_token');
  const query = params
    ? `?${new URLSearchParams(
        Object.entries(params).filter(([, value]) => value !== undefined && value !== null),
      ).toString()}`
    : '';

  const response = await fetch(`${baseUrl}${url}${query}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(!isFormData(body) && !isRawBody(body) && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: isFormData(body) || isRawBody(body) ? body : JSON.stringify(body) } : {}),
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = { message: response.statusText || 'Invalid response from server.' };
  }

  const isAuthEntry = url.startsWith('/auth/login') || url.startsWith('/auth/register');
  if (response.status === 401 && !isAuthEntry) {
    window.dispatchEvent(new CustomEvent('cineverse:unauthorized'));
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.response = { status: response.status, data: payload };
    throw error;
  }

  return { data: payload };
};

const api = {
  get: (url, config) => request('GET', url, config),
  post: (url, body, config) => request('POST', url, { ...config, body }),
  put: (url, body, config) => request('PUT', url, { ...config, body }),
  patch: (url, body, config) => request('PATCH', url, { ...config, body }),
  delete: (url, config) => request('DELETE', url, config),
};
export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';

export default api;