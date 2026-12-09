import { Platform } from 'react-native';

/** @param {number} maxWidth */
export function webContentWidth(maxWidth) {
  return Platform.OS === 'web' ? { width: /** @type {const} */ ('100%'), maxWidth, alignSelf: /** @type {const} */ ('center') } : null;
}
