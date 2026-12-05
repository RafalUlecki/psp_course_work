import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

export interface ParsePositiveIntEnvProps {
  raw: string | undefined;
  defaultValue: number;
  invalidError: string;
}

export type ParsePositiveIntEnvResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

export const parsePositiveIntEnv = (
  props: ParsePositiveIntEnvProps,
): ParsePositiveIntEnvResult => {
  const { raw, defaultValue, invalidError } = props;

  if (raw === undefined) {
    return okSuccess({ value: defaultValue });
  }

  const trimmed = raw.trim();
  if (trimmed === "") {
    return okSuccess({ value: defaultValue });
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 1) {
    return okFailure(invalidError);
  }

  return okSuccess({ value });
};