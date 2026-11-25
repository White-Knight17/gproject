/**
 * Guarded access to the browser APIs the services use.
 *
 * Every read is wrapped: a context without `localStorage` (tests, SSR, a browser
 * that denies storage) must degrade to the default instead of throwing. The keys
 * are the contract with the pre-paint script in `src/index.html`.
 */
export const STORAGE_KEYS = {
  theme: 'gproject.theme',
  language: 'gproject.lang',
} as const;

function storageArea(): Storage | null {
  try {
    const area: Storage | undefined = globalThis.localStorage;
    return area ?? null;
  } catch {
    return null;
  }
}

export function readStoredText<T extends string>(
  key: string,
  isValid: (value: string) => value is T,
): T | null {
  const area = storageArea();

  if (area === null) {
    return null;
  }

  try {
    const stored = area.getItem(key);
    return stored !== null && isValid(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function writeStoredText(key: string, value: string): void {
  const area = storageArea();

  if (area === null) {
    return;
  }

  try {
    area.setItem(key, value);
  } catch {
    // Storage is full or denied: the in-memory signal stays the source of truth.
  }
}

/** The document element, or null outside a browser document. */
export function documentRoot(): HTMLElement | null {
  return typeof document === 'undefined' ? null : document.documentElement;
}
