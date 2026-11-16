const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatItemDate(date: Date): string {
  return DATE_FORMAT.format(date);
}

const LONG_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatItemLongDate(date: Date): string {
  return LONG_DATE_FORMAT.format(date);
}
