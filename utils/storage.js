import AsyncStorage from '@react-native-async-storage/async-storage';

import { discardLogo } from './companyLogo';

const APPLICATIONS_KEY = 'launchpad.applications';
let pendingWrite = Promise.resolve();

// Serialize read-modify-write operations so overlapping saves cannot lose records.
function mutateApplications(change) {
  const operation = pendingWrite.then(async () => {
    const applications = await getApplications();
    const updated = change(applications);
    await AsyncStorage.setItem(APPLICATIONS_KEY, JSON.stringify(updated));
    const retained = new Set(updated.map((record) => record.imageUrl));
    for (const record of applications) {
      if (record.imageUrl && !retained.has(record.imageUrl)) discardLogo(record.imageUrl);
    }
    return updated;
  });
  pendingWrite = operation.catch(() => {});
  return operation;
}

export async function getApplications() {
  const stored = await AsyncStorage.getItem(APPLICATIONS_KEY);
  const applications = stored ? JSON.parse(stored) : [];
  if (!Array.isArray(applications)) throw new Error('Invalid application list');
  return applications;
}

export function saveApplication(application) {
  return mutateApplications((applications) => [application, ...applications]);
}

export async function updateApplication(id, changes) {
  const updated = await mutateApplications((applications) => {
    if (!applications.some((application) => application.id === id)) throw new Error('Application not found');
    return applications.map((application) => application.id === id ? { ...application, ...changes, id } : application);
  });
  return updated.find((application) => application.id === id);
}

export function deleteApplication(id) {
  return mutateApplications((applications) => applications.filter((application) => application.id !== id));
}

// Merge within the write queue so simultaneous saves and imports keep every record.
export async function importApplications(records) {
  let added = 0;
  const applications = await mutateApplications((saved) => {
    const ids = new Set(saved.map((application) => application.id));
    const incoming = records.filter((record) => {
      if (ids.has(record.id)) return false;
      ids.add(record.id);
      return true;
    });
    added = incoming.length;
    return [...incoming, ...saved];
  });
  return { applications, added };
}
