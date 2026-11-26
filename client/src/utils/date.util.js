import {
  AFTERNOON_START_HOUR,
  DATE_LOCALE,
  DAY_MS,
  EVENING_START_HOUR,
  GREETINGS,
} from "@/constants";

export const formatLongDate = (date) => {
  return new Intl.DateTimeFormat(DATE_LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
};

export const formatShortDate = (date) => {
  return new Intl.DateTimeFormat(DATE_LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
};

const startOfTodayUtc = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};

export const getDaysUntil = (date) => {
  return Math.round((new Date(date).getTime() - startOfTodayUtc()) / DAY_MS);
};

export const getElapsedShare = (startDate, endDate) => {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const total = end - start;

  if (total <= 0) {
    return 1;
  }

  const elapsed = startOfTodayUtc() - start;
  return Math.min(Math.max(elapsed / total, 0), 1);
};

export const getGreeting = (date = new Date()) => {
  const hour = date.getHours();

  if (hour >= EVENING_START_HOUR) {
    return GREETINGS.EVENING;
  }

  if (hour >= AFTERNOON_START_HOUR) {
    return GREETINGS.AFTERNOON;
  }

  return GREETINGS.MORNING;
};
