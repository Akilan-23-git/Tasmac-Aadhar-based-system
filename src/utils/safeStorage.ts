/**
 * FILE: safeStorage.ts
 * PURPOSE: A robust wrapper around localStorage to prevent crashes in blocked/untrusted iframe environments.
 * If localStorage is inaccessible, falls back gracefully to a transient in-memory dictionary.
 */

// Simple in-memory fallback dictionary
const memoryStorage: Record<string, string> = {};

let isLocalStorageAvailable = false;
try {
  const testKey = "__tnpds_storage_test__";
  window.localStorage.setItem(testKey, testKey);
  window.localStorage.removeItem(testKey);
  isLocalStorageAvailable = true;
} catch (e) {
  console.warn("localStorage is not accessible. Using high-fidelity transient memory storage instead.", e);
  isLocalStorageAvailable = false;
}

export const safeStorage = {
  getItem(key: string): string | null {
    if (isLocalStorageAvailable) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        // Fallback to memory
      }
    }
    return key in memoryStorage ? memoryStorage[key] : null;
  },

  setItem(key: string, value: string): void {
    if (isLocalStorageAvailable) {
      try {
        window.localStorage.setItem(key, value);
        return;
      } catch (e) {
        // Fallback to memory
      }
    }
    memoryStorage[key] = String(value);
  },

  removeItem(key: string): void {
    if (isLocalStorageAvailable) {
      try {
        window.localStorage.removeItem(key);
        return;
      } catch (e) {
        // Fallback to memory
      }
    }
    delete memoryStorage[key];
  },

  clear(): void {
    if (isLocalStorageAvailable) {
      try {
        window.localStorage.clear();
        return;
      } catch (e) {
        // Fallback to memory
      }
    }
    for (const key in memoryStorage) {
      delete memoryStorage[key];
    }
  }
};
