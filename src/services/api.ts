/**
 * API Service - Centralized HTTP client
 * Handles all API requests with consistent error handling and interceptors
 */

import { config } from '../config';

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface ApiError {
  success: false;
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

// Request configuration
interface RequestConfig extends RequestInit {
  timeout?: number;
}

/**
 * Creates a fetch request with timeout support
 */
const fetchWithTimeout = async (
  url: string,
  options: RequestConfig = {}
): Promise<Response> => {
  const { timeout = config.api.timeout, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Get authorization headers
 */
const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('accessToken');
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  // super_user: tell the backend which gram panchayat to operate on
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user?.user_type === 'super_user') {
      const gp = JSON.parse(localStorage.getItem('activeGp') || 'null');
      if (gp?.gram_panchayat_id) headers['X-Active-Gp'] = String(gp.gram_panchayat_id);
    }
  } catch {
    // ignore — no active GP header
  }
  return headers;
};

/**
 * Build full URL with base
 */
const buildUrl = (endpoint: string): string => {
  const baseUrl = config.api.baseUrl.replace(/\/$/, '');
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${path}`;
};

/* ---------- Session refresh ----------
   The access token expires after ~1 hour (counted from login, not from activity).
   On a 401 the client silently swaps the refresh token for a new pair and retries the
   request once — so a user who keeps working is never logged out. Every refresh also
   renews the refresh token, so the session only ends after a long idle period (refresh
   token expired) → then the user goes straight to the login page. A network problem
   never logs anyone out. */
const AUTH_PATH = /^\/?auth\//;
type RefreshResult = 'ok' | 'expired' | 'offline';
let refreshInFlight: Promise<RefreshResult> | null = null;

const refreshSession = (): Promise<RefreshResult> => {
  if (refreshInFlight) return refreshInFlight; // many parallel 401s → one refresh
  refreshInFlight = (async (): Promise<RefreshResult> => {
    const rt = localStorage.getItem('refreshToken');
    if (!rt) return 'expired';
    try {
      const res = await fetchWithTimeout(buildUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: rt }),
      });
      const body = (await res.json().catch(() => null)) as ApiResponse<{ access_token?: string; refresh_token?: string }> | null;
      if (res.ok && body?.success && body.data?.access_token) {
        localStorage.setItem('accessToken', body.data.access_token);
        if (body.data.refresh_token) localStorage.setItem('refreshToken', body.data.refresh_token);
        return 'ok';
      }
      // another tab may have refreshed (and rotated the refresh token) meanwhile
      if (localStorage.getItem('refreshToken') !== rt) return 'ok';
      return res.status >= 500 ? 'offline' : 'expired';
    } catch {
      return 'offline';
    }
  })().finally(() => { refreshInFlight = null; });
  return refreshInFlight;
};

const SESSION_KEYS = ['accessToken', 'refreshToken', 'user', 'userRole', 'isAuthenticated', 'activeGp', 'psm_applock_locked', 'psm_force_pwd'];
let sessionEnding = false;
/** Session is really over (refresh token expired / revoked) → clear it and open login. */
const endSession = () => {
  if (sessionEnding) return;
  sessionEnding = true;
  SESSION_KEYS.forEach((k) => localStorage.removeItem(k));
  if (!window.location.pathname.startsWith('/login')) window.location.href = '/login';
};

/** fetch with auth headers; on 401 refresh the session once and retry the request */
const authedFetch = async (endpoint: string, init: () => RequestConfig): Promise<Response> => {
  const tokenUsed = localStorage.getItem('accessToken');
  const res = await fetchWithTimeout(buildUrl(endpoint), init());
  if (res.status !== 401 || !tokenUsed || AUTH_PATH.test(endpoint)) return res;
  // another tab may already have a fresh token
  if (localStorage.getItem('accessToken') !== tokenUsed) return fetchWithTimeout(buildUrl(endpoint), init());
  const r = await refreshSession();
  if (r === 'ok') return fetchWithTimeout(buildUrl(endpoint), init());
  if (r === 'expired') endSession();
  return res;
};

/**
 * Handle API response
 */
const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  const contentType = response.headers.get('content-type');

  let data: ApiResponse<T>;

  if (contentType?.includes('application/json')) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = {
      success: response.ok,
      message: text || response.statusText,
    };
  }

  if (!response.ok) {
    throw {
      success: false,
      message: data.message || 'An error occurred',
      status: response.status,
      errors: data.errors,
    } as ApiError;
  }

  return data;
};

/**
 * Handle API errors
 */
const handleError = (error: unknown): ApiError => {
  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return {
        success: false,
        message: 'Request timeout. Please try again.',
        status: 408,
      };
    }
    return {
      success: false,
      message: error.message || 'Network error. Please check your connection.',
      status: 0,
    };
  }

  if (typeof error === 'object' && error !== null && 'status' in error) {
    return error as ApiError;
  }

  return {
    success: false,
    message: 'An unexpected error occurred',
    status: 500,
  };
};

/**
 * API Client
 */
export const api = {
  /**
   * GET request
   */
  get: async <T>(endpoint: string, options?: RequestConfig): Promise<ApiResponse<T>> => {
    try {
      const response = await authedFetch(endpoint, () => ({
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
          ...options?.headers,
        },
        ...options,
      }));
      return handleResponse<T>(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  /**
   * POST request
   */
  post: async <T>(
    endpoint: string,
    body?: unknown,
    options?: RequestConfig
  ): Promise<ApiResponse<T>> => {
    try {
      const response = await authedFetch(endpoint, () => ({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
          ...options?.headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        ...options,
      }));
      return handleResponse<T>(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  /**
   * PUT request
   */
  put: async <T>(
    endpoint: string,
    body?: unknown,
    options?: RequestConfig
  ): Promise<ApiResponse<T>> => {
    try {
      const response = await authedFetch(endpoint, () => ({
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
          ...options?.headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        ...options,
      }));
      return handleResponse<T>(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  /**
   * PATCH request
   */
  patch: async <T>(
    endpoint: string,
    body?: unknown,
    options?: RequestConfig
  ): Promise<ApiResponse<T>> => {
    try {
      const response = await authedFetch(endpoint, () => ({
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
          ...options?.headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        ...options,
      }));
      return handleResponse<T>(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  /**
   * DELETE request
   */
  delete: async <T>(endpoint: string, options?: RequestConfig): Promise<ApiResponse<T>> => {
    try {
      const response = await authedFetch(endpoint, () => ({
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
          ...options?.headers,
        },
        ...options,
      }));
      return handleResponse<T>(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  /**
   * Upload file(s) with multipart/form-data
   */
  upload: async <T>(
    endpoint: string,
    formData: FormData,
    options?: RequestConfig
  ): Promise<ApiResponse<T>> => {
    try {
      const response = await authedFetch(endpoint, () => ({
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          // Don't set Content-Type for FormData - browser will set it with boundary
        },
        body: formData,
        ...options,
      }));
      return handleResponse<T>(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

export default api;
