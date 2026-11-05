import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const prefix = 'launchpad-logo:';

function ownedFile(value) {
  if (!value?.startsWith(prefix)) return null;
  const name = value.slice(prefix.length);
  if (!/^[a-z0-9-]+\.[a-z0-9]+$/i.test(name)) return null;
  return new File(Paths.document, 'company-logos', name);
}

export function logoUri(value) {
  return ownedFile(value)?.uri ?? value;
}

export function discardLogo(value) {
  try {
    const file = ownedFile(value);
    if (file?.exists) file.delete();
  } catch {
    // A cleanup failure should never undo a successful application save.
  }
}

export async function storePickedLogo(asset) {
  if (Platform.OS === 'web') {
    if (!asset.base64) throw new Error('Missing image data');
    return `data:${asset.mimeType};base64,${asset.base64}`;
  }
  const source = new File(asset.uri);
  const extension = /^\.[a-z0-9]+$/i.test(source.extension) ? source.extension : '.jpg';
  const value = prefix + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) + extension;
  new Directory(Paths.document, 'company-logos').create({ idempotent: true });
  try {
    await source.copy(ownedFile(value));
    return value;
  } catch (error) {
    discardLogo(value);
    throw error;
  }
}
