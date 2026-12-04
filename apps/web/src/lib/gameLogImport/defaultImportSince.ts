import { DEFAULT_IMPORT_LOOKBACK_DAYS } from "./constants";

const startOfUtcDay = (date: Date): Date =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

export const defaultImportSince = (now: Date): Date => {
  const today = startOfUtcDay(now);
  const since = new Date(today.getTime());
  since.setUTCDate(since.getUTCDate() - (DEFAULT_IMPORT_LOOKBACK_DAYS - 1));
  return since;
};

export const eachUtcDateFromSince = (props: {
  since: Date;
  through: Date;
}): Date[] => {
  const { since, through } = props;
  const from = startOfUtcDay(since);
  const to = startOfUtcDay(through);
  const dates: Date[] = [];
  const cursor = new Date(from.getTime());

  while (cursor.getTime() <= to.getTime()) {
    dates.push(new Date(cursor.getTime()));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return dates;
};

export const formatYyyymmddUtc = (date: Date): string => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
};