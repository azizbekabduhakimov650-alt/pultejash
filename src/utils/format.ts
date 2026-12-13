const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
];

const UZ_WEEKDAYS_FULL = [
  'Yakshanba',
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

const UZ_WEEKDAYS_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

export function formatSom(amount: number, withSuffix = true): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const signed = rounded < 0 ? `-${formatted}` : formatted;
  return withSuffix ? `${signed} so'm` : signed;
}

export function formatDigitsInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const clean = digits.replace(/^0+(?=\d)/, '');
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function parseFormattedAmount(formatted: string): number {
  const digits = formatted.replace(/\s+/g, '').replace(/\D/g, '');
  if (!digits) return 0;
  const num = Number(digits);
  return Number.isFinite(num) ? num : 0;
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return toLocalDateKey(new Date());
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function addDaysToKey(dateKey: string, deltaDays: number): string {
  const d = parseLocalDateKey(dateKey);
  d.setDate(d.getDate() + deltaDays);
  return toLocalDateKey(d);
}

export function getLocalMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getMondayDate(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
  const day = d.getDay(); // 0 (Sun) - 6 (Sat)
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getDaysInMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(year, monthIndexZeroBased + 1, 0).getDate();
}

export function formatUzbekDayHeader(dateKey: string): string {
  const todayKey = getTodayKey();
  const yesterdayKey = addDaysToKey(todayKey, -1);
  const d = parseLocalDateKey(dateKey);
  const dayNum = d.getDate();
  const monthName = UZ_MONTHS[d.getMonth()];
  const weekday = UZ_WEEKDAYS_FULL[d.getDay()];

  if (dateKey === todayKey) {
    return `Bugun · ${dayNum}-${monthName}`;
  }
  if (dateKey === yesterdayKey) {
    return `Kecha · ${dayNum}-${monthName}`;
  }
  return `${dayNum}-${monthName}, ${weekday}`;
}

export function formatUzbekMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const monthIdx = Number(mStr) - 1;
  const monthName = UZ_MONTHS[monthIdx] || '';
  const capitalized = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  return `${capitalized} ${year}`;
}

export function getShortWeekdayLabel(dateKey: string): string {
  const d = parseLocalDateKey(dateKey);
  return UZ_WEEKDAYS_SHORT[d.getDay()];
}

export function formatShortDate(dateKey: string): string {
  const d = parseLocalDateKey(dateKey);
  return `${d.getDate()}-${UZ_MONTHS[d.getMonth()].slice(0, 3)}`;
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
