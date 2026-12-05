export interface OkFailure {
  ok: false;
  error: string;
}

export interface OkFailureBare {
  ok: false;
}

export const okFailure = (error: string): OkFailure => ({
  ok: false,
  error,
});

export const okFailureBare = (): OkFailureBare => ({
  ok: false,
});

export const okSuccess = <T extends object>(
  payload: T,
): { ok: true } & T => ({
  ok: true,
  ...payload,
});

export const okSuccessEmpty = (): { ok: true } => ({
  ok: true,
});