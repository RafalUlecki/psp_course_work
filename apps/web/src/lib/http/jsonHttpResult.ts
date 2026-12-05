export interface JsonErrorBody {
  error: string;
}

export const jsonHttpError = (
  status: number,
  error: string,
): { status: number; body: JsonErrorBody } => ({
  status,
  body: { error },
});

export const jsonHttpOk = <T>(
  status: number,
  body: T,
): { status: number; body: T } => ({
  status,
  body,
});

export const badRequestJson = (error: string): { status: number; body: JsonErrorBody } =>
  jsonHttpError(400, error);