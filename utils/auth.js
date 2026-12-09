import { ApiError, apiRequest } from './api';
import { readSessionToken, removeSessionToken, writeSessionToken } from './sessionStorage';

const SESSION_KEY = 'launchpad.session-token';

export function signup({ name, email, password }) {
  return apiRequest('/signup', {
    method: 'POST',
    body: { name, email, password },
  });
}

export async function login({ email, password }) {
  const { access_token: token } = await apiRequest('/login', {
    method: 'POST',
    body: { email, password },
  });
  if (typeof token !== 'string' || !token.trim()) {
    throw new ApiError('The server did not return a session token. Please try again.', 200);
  }
  await writeSessionToken(SESSION_KEY, token);
  return token;
}

export async function restoreSession() {
  const token = await readSessionToken(SESSION_KEY);
  if (!token) return null;

  try {
    await apiRequest('/applications', { token });
    return token;
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    await logout();
    return null;
  }
}

export function logout() {
  return removeSessionToken(SESSION_KEY);
}

export function changeEmail(email, currentPassword, token) {
  return apiRequest('/account/email', {
    method: 'PUT', token, body: { email, current_password: currentPassword },
  });
}

export function changePassword(password, currentPassword, token) {
  return apiRequest('/account/password', {
    method: 'PUT', token, body: { password, current_password: currentPassword },
  });
}

export function deleteAccount(currentPassword, token) {
  return apiRequest('/account', {
    method: 'DELETE', token, body: { current_password: currentPassword },
  });
}
