export interface PostWebRegisterProps {
  email: string;
  password: string;
  registerPath: string;
  fetchImpl: typeof fetch;
}

export type PostWebRegisterResult =
  | {
      ok: true;
      token: string;
      refreshToken: string;
      accessExpiresAt: string;
    }
  | { ok: false; kind: "email_taken" }
  | { ok: false; kind: "validation"; message: string }
  | { ok: false; kind: "network" }
  | { ok: false; kind: "unexpected" };