const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://launchpad-api-uaib.onrender.com';
const REQUEST_TIMEOUT_MS = 75_000;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** @param {string} path
 * @param {{ method?: string, body?: object, token?: string }} [options]
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = new Headers({ Accept: 'application/json' });
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(API_BASE_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.status === 204) return null;

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const detail = data?.detail;
      const message = typeof detail === 'string'
        ? detail
        : response.status === 422
          ? 'Please check the information you entered.'
          : 'The server could not complete the request. Please try again.';
      throw new ApiError(message, response.status);
    }

    if (data === null) {
      throw new ApiError('The server returned an unexpected response. Please try again.', response.status);
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const message = controller.signal.aborted
      ? 'The server took too long to respond. Please try again.'
      : 'Could not reach Launchpad. Check your connection and try again.';
    throw new ApiError(message, null);
  } finally {
    clearTimeout(timeout);
  }
}
