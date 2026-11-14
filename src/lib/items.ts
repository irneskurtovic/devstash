const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatItemDate(date: Date): string {
  return DATE_FORMAT.format(date);
}
