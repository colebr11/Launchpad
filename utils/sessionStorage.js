import * as SecureStore from 'expo-secure-store';

export const readSessionToken = SecureStore.getItemAsync;
export const writeSessionToken = SecureStore.setItemAsync;
export const removeSessionToken = SecureStore.deleteItemAsync;
