export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function shiftDate(date: Date, days: number): Date {
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  shifted.setDate(shifted.getDate() + days);
  return shifted;
}

export function getLastSevenDateKeys(now = new Date()): string[] {
  return Array.from({ length: 7 }, (_, index) =>
    localDateKey(shiftDate(now, index - 6)),
  );
}

export function formatDate(key: string, options?: Intl.DateTimeFormatOptions): string {
  const date = dateFromKey(key);
  return new Intl.DateTimeFormat(undefined, options ?? {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(date);
}

export function isValidCalendarDate(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const date = dateFromKey(key);
  return !Number.isNaN(date.valueOf()) && localDateKey(date) === key;
}
