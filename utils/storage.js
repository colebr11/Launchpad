import { ApiError, apiRequest } from './api';

/** @param {string} token */
export async function getAccountApplications(token) {
  if (!token?.trim()) throw new ApiError('Log in to view your applications.', 401);

  const applications = await apiRequest('/applications', { token });
  if (!Array.isArray(applications)) throw new Error('Invalid application list');

  return applications.map(toAccountApplication);
}

/** @param {string} id
 * @param {string} token
 */
export async function getAccountApplication(id, token) {
  if (!token?.trim()) throw new ApiError('Log in to view your applications.', 401);
  if (!id) return null;

  try {
    return toAccountApplication(await apiRequest('/applications/' + encodeURIComponent(id), { token }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

function toAccountApplication({ id, company, position, status, notes, application_date, status_date, created_at, logo_url }) {
  return {
    id,
    company,
    position,
    status,
    notes,
    date: application_date,
    statusDate: status_date,
    createdAt: created_at,
    imageUrl: logo_url,
  };
}

export function createAccountApplication(application, token) {
  return writeAccountApplication('/applications', 'POST', application, token);
}

export function updateAccountApplication(id, application, token) {
  return writeAccountApplication('/applications/' + encodeURIComponent(id), 'PUT', application, token);
}

export async function deleteAccountApplication(id, token) {
  if (!token?.trim()) throw new ApiError('Log in to delete your application.', 401);

  await apiRequest('/applications/' + encodeURIComponent(id), { method: 'DELETE', token });
}

async function writeAccountApplication(path, method, application, token) {
  if (!token?.trim()) throw new ApiError('Log in to save your application.', 401);

  const { company, position, date, status, notes, imageUrl } = application;
  const record = await apiRequest(path, {
    method,
    token,
    body: { company, position, application_date: date, status, notes, logo_url: imageUrl },
  });
  return toAccountApplication(record);
}
