export const APP_TIME_ZONE = "Europe/Berlin";

type DateKeyParts = {
  year: number;
  month: number;
  day: number;
};

const weekdayMap: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const getDateKeyParts = (date: Date, timeZone: string = APP_TIME_ZONE): DateKeyParts => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
    day: Number(parts.find((part) => part.type === "day")?.value),
  };
};

export const toDateKey = (
  partsOrDate: DateKeyParts | Date,
  timeZone: string = APP_TIME_ZONE
): string => {
  const parts =
    partsOrDate instanceof Date ? getDateKeyParts(partsOrDate, timeZone) : partsOrDate;

  return `${parts.year.toString().padStart(4, "0")}-${parts.month
    .toString()
    .padStart(2, "0")}-${parts.day.toString().padStart(2, "0")}`;
};

export const getCurrentDateKey = (timeZone: string = APP_TIME_ZONE): string =>
  toDateKey(new Date(), timeZone);

export const parseDateKey = (dateKey: string): DateKeyParts => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return { year, month, day };
};

export const dateKeyToUtcDate = (dateKey: string): Date => {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
};

export const addDaysToDateKey = (dateKey: string, days: number): string => {
  const date = dateKeyToUtcDate(dateKey);
  date.setUTCDate(date.getUTCDate() + days);

  return toDateKey({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
};

export const getYesterdayDateKey = (timeZone: string = APP_TIME_ZONE): string =>
  addDaysToDateKey(getCurrentDateKey(timeZone), -1);

export const getWeekStartDateKey = (timeZone: string = APP_TIME_ZONE): string => {
  const now = new Date();
  const dateKey = getCurrentDateKey(timeZone);
  const weekdayLabel = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(now);
  const day = weekdayMap[weekdayLabel] ?? 1;
  const daysToMonday = day === 0 ? 6 : day - 1;

  return addDaysToDateKey(dateKey, -daysToMonday);
};

export const getMonthStartDateKey = (timeZone: string = APP_TIME_ZONE): string => {
  const { year, month } = getDateKeyParts(new Date(), timeZone);
  return toDateKey({ year, month, day: 1 });
};

export const formatDateKey = (
  dateKey: string,
  options: Intl.DateTimeFormatOptions
): string =>
  new Intl.DateTimeFormat("en-US", {
    ...options,
    timeZone: "UTC",
  }).format(dateKeyToUtcDate(dateKey));

export const getCurrentHour = (timeZone: string = APP_TIME_ZONE): number =>
  Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      hour12: false,
    }).format(new Date())
  );
