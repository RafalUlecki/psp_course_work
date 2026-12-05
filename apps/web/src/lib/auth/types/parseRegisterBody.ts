export interface ParseRegisterBodyProps {
  bodyText: string;
}

export type ParseRegisterBodyResult =
  | { ok: true; email: string; password: string }
  | { ok: false; error: string };