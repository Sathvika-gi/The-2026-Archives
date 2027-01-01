import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_BUCKET,
  SUPABASE_TABLE,
  SUPABASE_ROW_ID,
} from './supabaseClient';

/**
 * Dual-mode persistence:
 * - When VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are set: uploads media to
 *   Supabase Storage (`archive-media`) and saves JSON state to `archive_state`
 *   so every visitor sees the live photos, videos, and text.
 * - Otherwise: falls back to local browser IndexedDB.
 */

const DB_NAME = 'sathvika_2026_archive_db';
const DB_VERSION = 1;
const MEDIA_STORE = 'media_blobs';
const CONTENT_STORE = 'content_overrides';
const OVERRIDES_KEY = 'archive_overrides_v1';

export interface StoredMediaEntry {
  key: string;
  blob: Blob;
  mimeType: string;
  fileName: string;
  updatedAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(CONTENT_STORE)) {
        db.createObjectStore(CONTENT_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function sanitizePath(key: string, fileName: string): string {
  const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '/');
  const ext = fileName.includes('.')
    ? fileName.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'bin'
    : 'bin';
  return `${safeKey}-${Date.now()}.${ext}`;
}

export async function saveMediaBlob(key: string, file: File): Promise<string> {
  if (isSupabaseConfigured && supabase) {
    const path = sanitizePath(key, file.name);
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type || undefined,
      });

    if (error) {
      throw new Error(`Supabase upload failed: ${error.message}`);
    }

    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  const db = await openDB();
  const entry: StoredMediaEntry = {
    key,
    blob: file,
    mimeType: file.type,
    fileName: file.name,
    updatedAt: Date.now(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE, 'readwrite');
    tx.objectStore(MEDIA_STORE).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return URL.createObjectURL(file);
}

export async function deleteMediaBlob(key: string): Promise<void> {
  if (isSupabaseConfigured) {
    // Public URL is cleared from archive_state JSON by caller
    return;
  }

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE, 'readwrite');
    tx.objectStore(MEDIA_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAllMediaUrls(): Promise<Record<string, string>> {
  if (isSupabaseConfigured) {
    // Supabase public URLs are stored directly inside archive_state JSON
    return {};
  }

  const db = await openDB();
  const entries = await new Promise<StoredMediaEntry[]>((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE, 'readonly');
    const req = tx.objectStore(MEDIA_STORE).getAll();
    req.onsuccess = () => resolve((req.result as StoredMediaEntry[]) ?? []);
    req.onerror = () => reject(req.error);
  });

  const urls: Record<string, string> = {};
  for (const item of entries) {
    if (item.blob) {
      urls[item.key] = URL.createObjectURL(item.blob);
    }
  }
  return urls;
}

export async function saveContentOverrides<T>(data: T): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from(SUPABASE_TABLE).upsert(
      {
        id: SUPABASE_ROW_ID,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) {
      throw new Error(`Supabase save failed: ${error.message}`);
    }
    return;
  }

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(CONTENT_STORE, 'readwrite');
    tx.objectStore(CONTENT_STORE).put(data, OVERRIDES_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadContentOverrides<T>(): Promise<T | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(SUPABASE_TABLE)
      .select('data')
      .eq('id', SUPABASE_ROW_ID)
      .maybeSingle();

    if (error) {
      console.warn('Supabase load error:', error.message);
      return null;
    }
    return (data?.data as T) ?? null;
  }

  const db = await openDB();
  return new Promise<T | null>((resolve, reject) => {
    const tx = db.transaction(CONTENT_STORE, 'readonly');
    const req = tx.objectStore(CONTENT_STORE).get(OVERRIDES_KEY);
    req.onsuccess = () => resolve((req.result as T) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function clearAllStoredData(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from(SUPABASE_TABLE).delete().eq('id', SUPABASE_ROW_ID);
  }

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([MEDIA_STORE, CONTENT_STORE], 'readwrite');
    tx.objectStore(MEDIA_STORE).clear();
    tx.objectStore(CONTENT_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
