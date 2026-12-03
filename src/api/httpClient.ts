import { API_BASE_URL } from './routes';
import { getStoredToken } from './localAdapter';

export interface RequestOptions<TBody = unknown> {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: TBody;
  headers?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const USE_REMOTE_BACKEND = Boolean(import.meta.env.VITE_API_BASE_URL);

/**
 * Executes an HTTP request against the NestJS backend route.
 * When VITE_API_BASE_URL is configured, calls go directly over HTTP with Bearer JWT auth.
 * When running UI-only without an external NestJS server, delegates to localFallback().
 */
export async function apiRequest<TResponse, TBody = unknown>(
  route: string,
  options: RequestOptions<TBody> = {},
  localFallback?: () => TResponse | Promise<TResponse>,
): Promise<TResponse> {
  if (!USE_REMOTE_BACKEND && localFallback) {
    await new Promise((resolve) => setTimeout(resolve, 120));
    return localFallback();
  }

  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(`${API_BASE_URL}${route}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      if (response.status === 404 && localFallback) {
        return localFallback();
      }
      const errData = (await response.json().catch(() => ({}))) as { message?: string };
      throw new ApiError(errData.message || `Request failed (${response.status})`, response.status);
    }

    if (response.status === 204) {
      return undefined as TResponse;
    }

    return (await response.json()) as TResponse;
  } catch (err) {
    if (localFallback && !(err instanceof ApiError)) {
      return localFallback();
    }
    throw err;
  }
}
