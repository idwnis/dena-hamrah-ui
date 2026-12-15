/** Persian calendar dates and delivery times. */
import { SAME_DAY_CUTOFF_HOUR } from "../config.js";

const format = (date, options) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", options).format(new Date(date));

/** سه‌شنبه ۲۴ آذر */
export const formatWeekday = (date) => format(date, { weekday: "long", day: "numeric", month: "long" });
/** ۲۴ آذر ۱۴۰۵ */
export const formatDate = (date) => format(date, { day: "numeric", month: "long", year: "numeric" });
export const formatDateTime = (date) =>
  format(date, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

export const isSameDayDelivery = () => new Date().getHours() < SAME_DAY_CUTOFF_HOUR;

/** Next delivery in Shiraz: { word: "امروز" | "فردا", date: "سه‌شنبه ۲۴ آذر" } */
export const nextDelivery = () =>
  isSameDayDelivery()
    ? { word: "امروز", date: formatWeekday(new Date()) }
    : { word: "فردا", date: formatWeekday(daysFromNow(1)) };

/** Delivery window by post, outside Shiraz. */
export const postDelivery = () => `${formatWeekday(daysFromNow(2))} تا ${formatWeekday(daysFromNow(4))}`;
