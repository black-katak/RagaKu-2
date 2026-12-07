/**
 * Salinan data di akun: satu dokumen `users/{uid}` berisi snapshot AppData.
 * Setiap panggilan dibatasi waktu, karena tulis Firestore tidak pernah selesai saat offline.
 */
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from './firebase';
import type { AppData } from './model';

const TIMEOUT_MS = 10_000;

function withTimeout<T>(work: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS);
    work.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

export interface CloudCopy {
  data: AppData;
  savedAt: string;
}

/** `null` bila akun belum punya data. Melempar error bila gagal dibaca. */
export async function loadCloud(uid: string): Promise<CloudCopy | null> {
  const snap = await withTimeout(getDoc(doc(db, 'users', uid)));
  const raw = snap.exists() ? snap.data() : null;
  if (typeof raw?.snapshot !== 'string') return null;
  return { data: JSON.parse(raw.snapshot) as AppData, savedAt: String(raw.savedAt ?? '') };
}

export async function saveCloud(
  user: { userId: string; name: string; email: string },
  data: AppData,
): Promise<string> {
  const savedAt = new Date().toISOString();
  const snapshot = JSON.stringify({ ...data, reminder: null, reminderOffered: false });
  await withTimeout(
    setDoc(
      doc(db, 'users', user.userId),
      { uid: user.userId, displayName: user.name, email: user.email, snapshot, savedAt, updatedAt: serverTimestamp() },
      { merge: true },
    ),
  );
  return savedAt;
}

export function deleteCloud(uid: string): Promise<void> {
  return withTimeout(deleteDoc(doc(db, 'users', uid)));
}
