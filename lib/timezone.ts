export type TimeSlot = string; // "day-hour" e.g. "0-9" = Monday 9:00–10:00

export const DAY_MINUTES = 24 * 60;
export const WEEK_MINUTES = 7 * DAY_MINUTES;

// MeetFlow grid only supports Mon–Fri (0–4) and hours 9–17 (inclusive).
export const BUSINESS_DAY_MIN = 0;
export const BUSINESS_DAY_MAX = 4;
export const BUSINESS_HOUR_MIN = 9;
export const BUSINESS_HOUR_MAX = 17;

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export function parseTimeSlot(slot: TimeSlot): { dayIndex: number; hour: number } | null {
  const [dayStr, hourStr] = slot.split("-");
  const dayIndex = Number(dayStr);
  const hour = Number(hourStr);
  if (!Number.isFinite(dayIndex) || !Number.isFinite(hour)) return null;
  if (!isBusinessDay(dayIndex) || !isBusinessHour(hour)) return null;
  return { dayIndex, hour };
}

export function isBusinessDay(dayIndex: number) {
  return dayIndex >= BUSINESS_DAY_MIN && dayIndex <= BUSINESS_DAY_MAX;
}

export function isBusinessHour(hour: number) {
  return hour >= BUSINESS_HOUR_MIN && hour <= BUSINESS_HOUR_MAX;
}

export function toWeekMinutes(dayIndex: number, hour: number) {
  // Treat the provided dayIndex as 0=Mon ... 6=Sun in a 7-day week.
  return dayIndex * DAY_MINUTES + hour * 60;
}

export function toUtcWeekMinutes(dayIndex: number, hour: number, offsetMinutes: number) {
  // offsetMinutes follows the common convention: local = UTC + offsetMinutes.
  return mod(toWeekMinutes(dayIndex, hour) - offsetMinutes, WEEK_MINUTES);
}

export function utcWeekMinutesToLocalSlot(
  utcWeekMinutes: number,
  offsetMinutes: number
): TimeSlot | null {
  const localMinutes = mod(utcWeekMinutes + offsetMinutes, WEEK_MINUTES);
  const dayIndex = Math.floor(localMinutes / DAY_MINUTES);
  const hour = Math.floor((localMinutes % DAY_MINUTES) / 60);

  if (!isBusinessDay(dayIndex) || !isBusinessHour(hour)) return null;
  return `${dayIndex}-${hour}`;
}

export function viewerCandidateToMemberSlot(params: {
  viewerDayIndex: number;
  viewerHour: number;
  viewerOffsetMinutes: number;
  memberOffsetMinutes: number;
}): TimeSlot | null {
  const { viewerDayIndex, viewerHour, viewerOffsetMinutes, memberOffsetMinutes } = params;
  const utcWeekMinutes = toUtcWeekMinutes(viewerDayIndex, viewerHour, viewerOffsetMinutes);
  return utcWeekMinutesToLocalSlot(utcWeekMinutes, memberOffsetMinutes);
}

