import { createContext } from 'react';

export const SessionContext = createContext(/** @type {(token: string | null) => void} */ (() => {}));

export const SessionTokenContext = createContext(/** @type {string | null} */ (null));
