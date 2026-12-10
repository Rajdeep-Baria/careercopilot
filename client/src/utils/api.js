const rawBaseUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE_URL = rawBaseUrl
  ? rawBaseUrl.endsWith('/api')
    ? rawBaseUrl
    : `${rawBaseUrl}/api`
  : '/api';

/**
 * Fetch wrapper for API calls with JWT Bearer Token, timeout, and resilient error handling
 */
export async function apiRequest(endpoint, { body, headers, method = 'GET', timeout = 45000, ...customConfig } = {}) {
  const token = localStorage.getItem('careercopilot_token');

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeout);

  const config = {
    method,
    credentials: 'include',
    signal: controller.signal,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers
    },
    ...customConfig
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    clearTimeout(timer);

    let data = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { success: response.ok, error: { message: text || `HTTP ${response.status}: ${response.statusText}` } };
    }

    if (!response.ok || !data.success) {
      const errorMsg = data.error?.message || `Request failed with status ${response.status}`;
      const error = new Error(errorMsg);
      error.code = data.error?.code || 'API_ERROR';
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data.data;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      const timeoutError = new Error('Request timed out. Please check your network connection and retry.');
      timeoutError.code = 'TIMEOUT_ERROR';
      throw timeoutError;
    }
    if (!err.code) {
      err.code = 'NETWORK_ERROR';
    }
    throw err;
  }
}

