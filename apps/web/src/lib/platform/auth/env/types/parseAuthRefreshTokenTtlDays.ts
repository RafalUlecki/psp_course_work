export interface ParseAuthRefreshTokenTtlDaysProps {
  raw: string | undefined;
}

export type ParseAuthRefreshTokenTtlDaysResult =
  | { ok: true; days: number }
  | { ok: false; error: string };