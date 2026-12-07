import type { Reminder } from './model';

/** Pengingat hanya ada di aplikasi ponsel. */
export const remindersSupported: boolean = false;
export async function scheduleReminder(reminder: Reminder): Promise<'ok' | 'denied' | 'failed'> {
  void reminder;
  return 'failed';
}
export async function cancelReminders(): Promise<void> {}
export async function onReminderTap(open: () => void): Promise<() => void> {
  void open;
  return () => {};
}
