import { isValidImageUrl } from './imageUrl';
import { statuses } from './applicationOptions';

const SAMPLE_URL = 'https://raw.githubusercontent.com/colebr11/launchpad-sample-data/main/sample-applications.json';

export async function fetchSampleApplications() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(SAMPLE_URL, { signal: controller.signal });
    if (!response.ok) throw new Error('Sample download failed');
    const records = await response.json();
    if (!Array.isArray(records) || records.length === 0) throw new Error('Invalid samples');
    const ids = new Set();
    return records.map((record) => {
      if (!record || typeof record.id !== 'string' || !/^sample-[0-9]+$/.test(record.id) || ids.has(record.id) ||
          typeof record.company !== 'string' || !record.company.trim() ||
          typeof record.position !== 'string' || !record.position.trim() ||
          typeof record.date !== 'string' || !Number.isFinite(Date.parse(record.date)) ||
          !statuses.includes(record.status) || typeof record.notes !== 'string' || !isValidImageUrl(record.imageUrl ?? '')) {
        throw new Error('Invalid sample record');
      }
      ids.add(record.id);
      const { id, company, position, date, status, notes } = record;
      return { id, company, position, date, status, notes, imageUrl: (record.imageUrl ?? '').trim() };
    });
  } finally {
    clearTimeout(timeout);
  }
}
