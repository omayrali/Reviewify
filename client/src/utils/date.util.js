import { DATE_LOCALE } from "@/constants";

export const formatLongDate = (date) => {
  return new Intl.DateTimeFormat(DATE_LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
};
