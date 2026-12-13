/**
 * Envoltorio seguro de localStorage para preferencias y textos livianos.
 * Tolera modo incógnito o cuota llena sin interrumpir la aplicación; los archivos
 * binarios deben almacenarse siempre en IndexedDB (offline-vault.ts).
 */

const PREFIX = "aleya:";

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* almacenamiento no disponible: no hay nada que borrar */
  }
}

/** Borra TODO lo que esta app guardó en el navegador (derecho de supresión, Ley 1581). */
export function removeAllAppKeys(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* almacenamiento no disponible */
  }
}

export const STORAGE_KEYS = {
  city: "ciudad-activa-v1",
  adopterProfile: "perfil-adoptante-v2",
  wizardDraft: "borrador-test-v2",
  fieldNotes: "cuaderno-campo-v1",
} as const;
