/**
 * Tanggal lokal perangkat dalam format YYYY-MM-DD.
 *
 * Jangan pakai `toISOString().slice(0, 10)`: itu tanggal UTC, jadi di Indonesia
 * antara pukul 00.00 dan 07.00 hasilnya masih tanggal kemarin.
 */
export function localDate(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function parse(date: string): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(date: string, days: number): string {
  const d = parse(date);
  d.setDate(d.getDate() + days);
  return localDate(d);
}

/** Selisih hari dari `from` ke `to` (positif bila `to` lebih baru). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);
}

/** Hari Senin pada minggu yang memuat `date`. */
export function weekStart(date: string): string {
  return addDays(date, -((parse(date).getDay() + 6) % 7));
}

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

/** "Senin, 7 Desember" */
export function formatDay(date: string): string {
  const d = parse(date);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

const SHORT_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/** "Sen" */
export function shortDay(date: string): string {
  return SHORT_DAYS[parse(date).getDay()];
}

/** Tanggal saja, mis. 8. */
export function dayOfMonth(date: string): number {
  return parse(date).getDate();
}

/** "8 sampai 14 Desember", atau "29 Desember sampai 4 Januari" bila beda bulan. */
export function formatRange(from: string, to: string): string {
  const a = parse(from);
  const b = parse(to);
  const end = `${b.getDate()} ${MONTHS[b.getMonth()]}`;
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()} sampai ${end}`
    : `${a.getDate()} ${MONTHS[a.getMonth()]} sampai ${end}`;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "7 Des" */
export function formatShort(date: string): string {
  const d = parse(date);
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`;
}
