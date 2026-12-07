/**
 * Pengingat latihan (notifikasi lokal).
 *
 * expo-notifications baru dimuat saat dipakai: izin hanya diminta ketika pengguna menyalakan
 * pengingat, dan masalah modul di Expo Go tidak ikut menjatuhkan aplikasi.
 */
import { Platform } from 'react-native';

import type { Reminder } from './model';

export const remindersSupported: boolean = true;
const CHANNEL = 'latihan';

async function load() {
  const N = await import('expo-notifications');
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  return N;
}

export async function scheduleReminder(reminder: Reminder): Promise<'ok' | 'denied' | 'failed'> {
  try {
    const N = await load();
    // Android 13+: dialog izin baru muncul setelah ada channel.
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync(CHANNEL, {
        name: 'Pengingat latihan',
        importance: N.AndroidImportance.DEFAULT,
      });
    }
    const permission = await N.requestPermissionsAsync();
    if (!permission.granted) return 'denied';
    await N.cancelAllScheduledNotificationsAsync();
    for (const weekday of reminder.weekdays) {
      await N.scheduleNotificationAsync({
        content: { title: 'Waktunya bergerak', body: 'Buka Hari Ini untuk melihat latihanmu.' },
        trigger: {
          type: N.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour: reminder.hour,
          minute: 0,
          channelId: CHANNEL,
        },
      });
    }
    return 'ok';
  } catch (error) {
    console.warn('Pengingat gagal dijadwalkan:', error);
    return 'failed';
  }
}

export async function cancelReminders(): Promise<void> {
  try {
    const N = await load();
    await N.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('Pengingat gagal dibatalkan:', error);
  }
}

/** Jalankan `open` saat pengingat diketuk. Mengembalikan fungsi untuk berhenti mendengarkan. */
export async function onReminderTap(open: () => void): Promise<() => void> {
  try {
    const N = await load();
    const sub = N.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  } catch {
    return () => {};
  }
}
