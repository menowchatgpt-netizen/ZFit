import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { ENV } from '@/constants/config';
import type { Database } from '@/types/database';

/**
 * SecureStore-backed adapter for the Supabase auth session. On iOS/Android
 * tokens land in the Keychain / Keystore. On web we transparently fall
 * back to AsyncStorage (which uses localStorage under the hood).
 *
 * SecureStore has a hard 2 KB cap per value, so we shard the JSON across
 * numbered chunks if it ever exceeds that. In practice Supabase JWTs are
 * well under the limit but we plan defensively.
 */
const CHUNK_SIZE = 1800;

const SecureStoreAdapter = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return AsyncStorage.getItem(key);
    const head = await SecureStore.getItemAsync(key);
    if (!head) return null;
    if (!head.startsWith('::chunked::')) return head;
    const count = Number(head.split('::')[2]);
    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(`${key}.${i}`);
      if (part == null) return null;
      parts.push(part);
    }
    return parts.join('');
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') return AsyncStorage.setItem(key, value);
    if (value.length <= CHUNK_SIZE) {
      await SecureStore.setItemAsync(key, value);
      return;
    }
    const parts = Math.ceil(value.length / CHUNK_SIZE);
    await SecureStore.setItemAsync(key, `::chunked::${parts}`);
    for (let i = 0; i < parts; i++) {
      await SecureStore.setItemAsync(
        `${key}.${i}`,
        value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
      );
    }
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') return AsyncStorage.removeItem(key);
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase: SupabaseClient<Database> = createClient<Database>(
  ENV.SUPABASE_URL,
  ENV.SUPABASE_ANON_KEY,
  {
    auth: {
      storage: SecureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);
