const VILNIUS_TIME_ZONE = "Europe/Vilnius";

const vilniusDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: VILNIUS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Calendar date (YYYY-MM-DD) in Europe/Vilnius for the given instant. */
export const vilniusCalendarDate = (instant: Date): string =>
  vilniusDateFormatter.format(instant);

export const vilniusShownDate = (instant: Date): Date =>
  new Date(`${vilniusCalendarDate(instant)}T00:00:00.000Z`);