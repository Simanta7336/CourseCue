export interface ExtensionStorageData {
  deviceToken?: string;
  apiUrl?: string;
  notifiedIds?: string[];
}

export const DEFAULT_API_URL = 'http://localhost:3000';

export async function getStoredToken(): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      resolve(localStorage.getItem('coursecue_ext_token'));
      return;
    }
    chrome.storage.local.get(['deviceToken'], (result) => {
      resolve(result.deviceToken || null);
    });
  });
}

export async function setStoredToken(token: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      localStorage.setItem('coursecue_ext_token', token);
      resolve();
      return;
    }
    chrome.storage.local.set({ deviceToken: token }, () => {
      resolve();
    });
  });
}

export async function clearStoredToken(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      localStorage.removeItem('coursecue_ext_token');
      resolve();
      return;
    }
    chrome.storage.local.remove(['deviceToken'], () => {
      resolve();
    });
  });
}

export async function getApiUrl(): Promise<string> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      resolve(localStorage.getItem('coursecue_api_url') || DEFAULT_API_URL);
      return;
    }
    chrome.storage.local.get(['apiUrl'], (result) => {
      resolve(result.apiUrl || DEFAULT_API_URL);
    });
  });
}

export async function setApiUrl(url: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      localStorage.setItem('coursecue_api_url', url);
      resolve();
      return;
    }
    chrome.storage.local.set({ apiUrl: url }, () => {
      resolve();
    });
  });
}
