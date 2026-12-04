export interface ParseRefreshBodyProps {
  bodyText: string;
}

export type ParseRefreshBodyResult =
  | { ok: true; refreshToken: string }
  | { ok: false; error: string };