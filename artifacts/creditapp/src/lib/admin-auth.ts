import { setAuthTokenGetter } from '@workspace/api-client-react';

const STORAGE_KEY = 'bp_admin_token';

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function storeAdminToken(token: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, token);
  } catch {
    // ignore
  }
}

export function clearAdminToken(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Call once at app startup so every API request includes the Bearer token. */
export function initAdminAuth(): void {
  setAuthTokenGetter(() => getStoredAdminToken());
}
