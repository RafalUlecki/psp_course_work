import type { RequireAuthSuccess } from "../../session/types/requireAuth";
import type { UnauthorizedHttpResult } from "../../session/types/unauthorizedResult";

export interface HandleAuthRevokeRequestProps {
  auth: RequireAuthSuccess;
  now?: Date;
}

export interface AuthRevokeSuccessResponse {
  revoked: true;
}

export interface AuthRevokeSuccessHttpResult {
  status: 200;
  body: AuthRevokeSuccessResponse;
}

export type AuthRevokeHttpResult =
  | AuthRevokeSuccessHttpResult
  | UnauthorizedHttpResult;
