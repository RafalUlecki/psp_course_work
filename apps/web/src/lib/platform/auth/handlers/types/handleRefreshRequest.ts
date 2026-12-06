import type { UnauthorizedHttpResult } from "../../session/types/unauthorizedResult";

export interface HandleRefreshRequestProps {
  bodyText: string;
  now?: Date;
}

export interface RefreshSuccessResponse {
  token: string;
  refreshToken: string;
  accessExpiresAt: string;
}

export interface RefreshSuccessHttpResult {
  status: 200;
  body: RefreshSuccessResponse;
}

export interface RefreshErrorResponse {
  error: string;
}

export interface RefreshErrorHttpResult {
  status: 400;
  body: RefreshErrorResponse;
}

export interface RefreshUnauthorizedHttpResult {
  status: 401;
  body: { error: "invalid_refresh_token" };
}

export type RefreshHttpResult =
  | RefreshSuccessHttpResult
  | RefreshErrorHttpResult
  | RefreshUnauthorizedHttpResult
  | UnauthorizedHttpResult;