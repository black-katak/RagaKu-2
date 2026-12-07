/** Identitas untuk batas pemakaian di server: id acak per perangkat, dan token bila masuk akun. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Auth } from 'firebase/auth';

import { auth } from './firebase';

export const firebaseAuth: Auth = auth;
export const DEVICE_KEY = 'ragaku.device_id';

export async function deviceId(): Promise<string> {
  const saved = await AsyncStorage.getItem(DEVICE_KEY);
  if (saved) return saved;
  const id = Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 10)).join('');
  await AsyncStorage.setItem(DEVICE_KEY, id);
  return id;
}

export async function idToken(): Promise<string | null> {
  const user = firebaseAuth.currentUser;
  if (!user) return null;
  try {
    return await Promise.race([
      user.getIdToken(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
    ]);
  } catch {
    return null;
  }
}
