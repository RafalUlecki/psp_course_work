import type { DefaultLastN } from "psp_course_work/shared/clientSettings/defaultLastN";

export interface ParseDefaultLastNBodyProps {
  bodyText: string;
}

export interface ParseDefaultLastNBodySuccess {
  ok: true;
  defaultLastN: DefaultLastN;
}

export interface ParseDefaultLastNBodyFailure {
  ok: false;
  error: string;
}

export type ParseDefaultLastNBodyResult =
  | ParseDefaultLastNBodySuccess
  | ParseDefaultLastNBodyFailure;