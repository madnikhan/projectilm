import type { DatePrecision } from "@prisma/client";

export function formatTimelineDate(
  startDate: Date | string | null | undefined,
  precision: DatePrecision,
  endDate?: Date | string | null,
): string {
  if (precision === "UNKNOWN" || !startDate) {
    return "Date unknown";
  }

  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  if (Number.isNaN(start.getTime())) return "Date unknown";

  const year = start.getUTCFullYear();
  const era = year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;

  let label = era;
  if (precision === "APPROXIMATE") label = `c. ${era}`;
  if (precision === "DISPUTED") label = `${era} (disputed)`;

  if (endDate) {
    const end = typeof endDate === "string" ? new Date(endDate) : endDate;
    if (!Number.isNaN(end.getTime())) {
      const endYear = end.getUTCFullYear();
      const endEra = endYear < 0 ? `${Math.abs(endYear)} BCE` : `${endYear} CE`;
      label = `${label} – ${endEra}`;
    }
  }

  return label;
}

export function toDateInputValue(date: Date | string | null | undefined): string {
  if (!date) return "";
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "";
  return value.toISOString().slice(0, 10);
}
