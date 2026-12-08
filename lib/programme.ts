import { differenceInCalendarDays, format } from "date-fns";
import { toZonedTime } from "date-fns-tz";

export const DEFAULT_PROGRAMME_START = "2027-01-01";
export const DEFAULT_TIMEZONE = "Europe/London";
export const DEFAULT_DAILY_TARGET_MINUTES = 180;
export const DEFAULT_WEEKLY_TARGET_MINUTES = 1080;

export type ProgrammeDayInfo = {
  timezone: string;
  programmeStart: Date;
  todayLabel: string;
  dayNumber: number | null;
  daysUntilStart: number | null;
  hasStarted: boolean;
};

/** Programme day relative to Europe/London calendar dates. */
export function getProgrammeDayInfo(
  now = new Date(),
  programmeStartIso = DEFAULT_PROGRAMME_START,
  timezone = DEFAULT_TIMEZONE,
): ProgrammeDayInfo {
  const zonedNow = toZonedTime(now, timezone);
  const [year, month, day] = programmeStartIso.split("-").map(Number);
  const programmeStart = toZonedTime(
    new Date(Date.UTC(year, month - 1, day, 12, 0, 0)),
    timezone,
  );

  const diff = differenceInCalendarDays(zonedNow, programmeStart);
  const hasStarted = diff >= 0;

  return {
    timezone,
    programmeStart,
    todayLabel: format(zonedNow, "EEE, d MMM yyyy"),
    dayNumber: hasStarted ? diff + 1 : null,
    daysUntilStart: hasStarted ? null : Math.abs(diff),
    hasStarted,
  };
}
