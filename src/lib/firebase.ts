import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as authModule from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const missingFirebaseConfig = Object.entries(firebaseConfig)
  .filter(([, value]) => !value?.trim())
  .map(([key]) => `EXPO_PUBLIC_FIREBASE_${key === 'apiKey' ? 'API_KEY' : key.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase()}`);

if (missingFirebaseConfig.length > 0) {
  throw new Error(
    `Firebase configuration is missing: ${missingFirebaseConfig.join(', ')}. ` +
      'Copy .env.example to .env, add your Firebase Web app values, and restart Expo.',
  );
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Helper to determine persistence based on platform.
//
// Android/iOS harus memakai getReactNativePersistence (AsyncStorage) -- kalau fungsi itu
// tidak ditemukan di export map firebase/auth (misal unstable_enablePackageExports di
// metro.config.js dimatikan), JANGAN diam-diam jatuh ke browserLocalPersistence: itu tidak
// punya storage di native, jadi user harus login ulang setiap buka app tanpa ada error yang
// terlihat. Lempar error jelas supaya ketahuan saat demo, bukan saat production.
const getAuthPersistence = () => {
  if (Platform.OS === 'web') {
    return authModule.browserLocalPersistence;
  }
  const getRNPersistence = (
    authModule as unknown as {
      getReactNativePersistence?: (storage: typeof AsyncStorage) => authModule.Persistence;
    }
  ).getReactNativePersistence;
  if (!getRNPersistence) {
    throw new Error(
      'getReactNativePersistence tidak ditemukan di firebase/auth. Metro kemungkinan ' +
        'me-resolve build browser. Cek unstable_enablePackageExports di metro.config.js.',
    );
  }
  return getRNPersistence(AsyncStorage);
};

export const auth = (() => {
  const provider = (app as any)._container?.getProvider?.('auth');
  if (provider?.isInitialized?.()) {
    return provider.getImmediate();
  }
  return authModule.initializeAuth(app, {
    persistence: getAuthPersistence(),
  });
})();

export const db = getFirestore(app);
