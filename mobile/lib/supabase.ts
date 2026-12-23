import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// URL polyfill only needed on native (not web SSR)
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('react-native-url-polyfill/auto');
}

// Ganti bila tabel dipindah ke schema lain (lihat komentar di supabase/schema.sql)
const DB_SCHEMA = 'public';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

function decodeBase64(input: string): string {
  try {
    if (typeof globalThis.atob === 'function') {
      return globalThis.atob(input);
    }
    return '';
  } catch {
    return '';
  }
}

function isSecretKey(k = ''): boolean {
  if (k.startsWith('sb_secret_')) return true;
  const parts = k.split('.');
  if (parts.length < 2) return false;
  try {
    const json = decodeBase64(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    return Boolean(json && JSON.parse(json).role === 'service_role');
  } catch {
    return false;
  }
}

export const configError =
  !url || !key || url.includes('your-project-ref')
    ? 'Supabase belum dikonfigurasi. Salin mobile/.env.example menjadi mobile/.env lalu isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY.'
    : isSecretKey(key)
      ? 'EXPO_PUBLIC_SUPABASE_ANON_KEY berisi secret/service_role key. Ganti dengan anon key publik dan segera rotasi key tersebut.'
      : '';

if (configError) {
  console.warn('[AdoptMeow Mobile] ' + configError);
}

// SSR-safe storage adapter (avoids "window is not defined" during static web export)
const isWeb = Platform.OS === 'web';
const hasWindow = typeof window !== 'undefined';

const storageAdapter = {
  getItem: async (storageKey: string): Promise<string | null> => {
    if (isWeb) {
      if (!hasWindow) return null;
      return window.localStorage.getItem(storageKey);
    }
    return AsyncStorage.getItem(storageKey);
  },
  setItem: async (storageKey: string, value: string): Promise<void> => {
    if (isWeb) {
      if (!hasWindow) return;
      window.localStorage.setItem(storageKey, value);
      return;
    }
    await AsyncStorage.setItem(storageKey, value);
  },
  removeItem: async (storageKey: string): Promise<void> => {
    if (isWeb) {
      if (!hasWindow) return;
      window.localStorage.removeItem(storageKey);
      return;
    }
    await AsyncStorage.removeItem(storageKey);
  },
};

export const supabase = createClient(
  configError ? 'https://belum-dikonfigurasi.invalid' : url,
  configError ? 'belum-dikonfigurasi' : key,
  {
    db: { schema: DB_SCHEMA },
    auth: {
      storage: storageAdapter,
      autoRefreshToken: hasWindow || !isWeb,
      persistSession: hasWindow || !isWeb,
      detectSessionInUrl: isWeb && hasWindow,
    },
  },
);

/** Ambil data dari hasil query Supabase, lempar error bila gagal */
export async function unwrap<T = unknown>(
  query: PromiseLike<{ data: unknown; error: { message: string } | null }>,
): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as T;
}
