/**
 * Returns a friendly time-of-day greeting key for the i18n `home.greeting*` set.
 */
export function greetingKey(now: Date = new Date()): 'home.greetingMorning' | 'home.greetingDay' | 'home.greetingEvening' {
  const h = now.getHours();
  if (h < 12) return 'home.greetingMorning';
  if (h < 18) return 'home.greetingDay';
  return 'home.greetingEvening';
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function formatMinutes(seconds: number): string {
  const m = Math.round(seconds / 60);
  return `${m}m`;
}
