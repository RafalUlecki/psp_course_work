export interface ParseAuthAccessTokenTtlMinutesProps {
  raw: string | undefined;
}

export type ParseAuthAccessTokenTtlMinutesResult =
  | { ok: true; minutes: number }
  | { ok: false; error: string };