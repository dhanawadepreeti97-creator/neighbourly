/**
 * Reusable API client.
 * - Base URL comes from VITE_API_URL env var.
 * - Automatically injects Authorization: Bearer <token> when a token
 *   is stored in localStorage under the key 'neighbourly_token'.
 * - Throws a plain Error with the server's message on non-2xx responses.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export const TOKEN_KEY = 'neighbourly_token';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {} } = options;

  // Attach JWT if present in localStorage
  const token = localStorage.getItem(TOKEN_KEY);
  const authHeader: Record<string, string> = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader,
      ...headers,         // caller-supplied headers take highest precedence
    },
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error((errorData as { message?: string }).message ?? `HTTP ${response.status}`);
  }

  if (response.status === 204) return {} as T;

  return response.json() as Promise<T>;
}

export const api = {
  get: <T>(endpoint: string, headers?: Record<string, string>) =>
    request<T>(endpoint, { method: 'GET', headers }),

  post: <T>(endpoint: string, body: unknown, headers?: Record<string, string>) =>
    request<T>(endpoint, { method: 'POST', body, headers }),

  put: <T>(endpoint: string, body: unknown, headers?: Record<string, string>) =>
    request<T>(endpoint, { method: 'PUT', body, headers }),

  patch: <T>(endpoint: string, body: unknown, headers?: Record<string, string>) =>
    request<T>(endpoint, { method: 'PATCH', body, headers }),

  delete: <T>(endpoint: string, headers?: Record<string, string>) =>
    request<T>(endpoint, { method: 'DELETE', headers }),
};
