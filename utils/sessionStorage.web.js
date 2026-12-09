export async function readSessionToken(key) {
  return window.sessionStorage.getItem(key);
}

export async function writeSessionToken(key, token) {
  window.sessionStorage.setItem(key, token);
}

export async function removeSessionToken(key) {
  window.sessionStorage.removeItem(key);
}
