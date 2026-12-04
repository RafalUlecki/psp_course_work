export interface PostWebLoginProps {
  email: string;
  password: string;
  loginPath: string;
  fetchImpl: typeof fetch;
}

export interface PostWebLoginSuccess {
  ok: true;
  token: string;
  refreshToken: string;
  accessExpiresAt: string;
}

export interface PostWebLoginFailure {
  ok: false;
  kind: "invalid_credentials" | "network" | "unexpected";
}

export type PostWebLoginResult = PostWebLoginSuccess | PostWebLoginFailure;