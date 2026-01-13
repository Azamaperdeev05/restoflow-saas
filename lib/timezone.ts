/**
 * Timezone utilities for Kazakhstan (UTC+5)
 */

// Kazakhstan timezone offset in hours
const KZ_OFFSET_HOURS = 5;

/**
 * Convert UTC date to Kazakhstan local time
 */
export function toKZTime(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : new Date(date.getTime());
  // Add KZ offset
  d.setTime(d.getTime() + KZ_OFFSET_HOURS * 60 * 60 * 1000);
  return d;
}

/**
 * Get current time in Kazakhstan
 */
export function nowKZ(): Date {
  const now = new Date();
  return toKZTime(now);
}

/**
 * Get start of today in Kazakhstan timezone (as UTC timestamp for DB queries)
 */
export function getTodayStartKZ(): Date {
  const now = new Date();
  // Current UTC time
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const utcSeconds = now.getUTCSeconds();
  
  // Calculate KZ hours
  const kzHours = (utcHours + KZ_OFFSET_HOURS) % 24;
  
  // Create today's start in KZ time, then convert back to UTC
  const todayKZ = new Date(now);
  todayKZ.setUTCHours(0, 0, 0, 0);
  
  // If KZ time rolled over to next day, adjust
  if (utcHours + KZ_OFFSET_HOURS >= 24) {
    // It's already "tomorrow" in KZ, so today started at yesterday UTC
  } else {
    // Subtract KZ offset to get UTC equivalent of KZ midnight
    todayKZ.setTime(todayKZ.getTime() - KZ_OFFSET_HOURS * 60 * 60 * 1000);
  }
  
  // Better approach: calculate directly
  const kzNow = new Date(now.getTime() + KZ_OFFSET_HOURS * 60 * 60 * 1000);
  kzNow.setUTCHours(0, 0, 0, 0);
  // Convert back to UTC
  const todayStartUTC = new Date(kzNow.getTime() - KZ_OFFSET_HOURS * 60 * 60 * 1000);
  
  return todayStartUTC;
}

/**
 * Get the hour in Kazakhstan time from a UTC date
 */
export function getKZHour(date: Date | string): number {
  const d = typeof date === 'string' ? new Date(date) : date;
  const kzDate = toKZTime(d);
  return kzDate.getUTCHours();
}

/**
 * Format date/time for display in KZ timezone
 */
export function formatKZDateTime(date: Date | string): string {
  const kzDate = toKZTime(date);
  
  const hours = kzDate.getUTCHours().toString().padStart(2, '0');
  const minutes = kzDate.getUTCMinutes().toString().padStart(2, '0');
  const day = kzDate.getUTCDate().toString().padStart(2, '0');
  const month = (kzDate.getUTCMonth() + 1).toString().padStart(2, '0');
  
  return `${day}.${month} ${hours}:${minutes}`;
}

/**
 * Format time only for display in KZ timezone
 */
export function formatKZTime(date: Date | string): string {
  const kzDate = toKZTime(date);
  
  const hours = kzDate.getUTCHours().toString().padStart(2, '0');
  const minutes = kzDate.getUTCMinutes().toString().padStart(2, '0');
  
  return `${hours}:${minutes}`;
}

/**
 * Get relative time string in Kazakh
 */
export function getRelativeTimeKZ(date: Date | string): string {
  const now = new Date();
  const d = typeof date === 'string' ? new Date(date) : date;
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 1) return 'Жаңа ғана';
  if (diffMins < 60) return `${diffMins} мин бұрын`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} сағ бұрын`;
  
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} күн бұрын`;
}
