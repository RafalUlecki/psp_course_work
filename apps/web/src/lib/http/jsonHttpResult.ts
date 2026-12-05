import { METHOD_NOT_ALLOWED_ERROR } from "psp_course_work/shared/http/errors";

export interface JsonErrorBody {
  error: string;
}

export const jsonHttpError = <const S extends number, const E extends string>(
  status: S,
  error: E,
): { status: S; body: { error: E } } => ({
  status,
  body: { error },
});

export const jsonHttpOk = <T, const S extends number>(
  status: S,
  body: T,
): { status: S; body: T } => ({
  status,
  body,
});

export const badRequestJson = (
  error: string,
): { status: 400; body: JsonErrorBody } => jsonHttpError(400, error);

export const notFoundJson = (
  error: string,
): { status: 404; body: JsonErrorBody } => jsonHttpError(404, error);

export const methodNotAllowedJson = (): { status: 405; body: JsonErrorBody } =>
  jsonHttpError(405, METHOD_NOT_ALLOWED_ERROR);