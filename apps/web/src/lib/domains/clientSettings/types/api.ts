import type { ForbiddenHttpResult } from "../../../platform/auth/types/forbiddenResult";
import type { UnauthorizedHttpResult } from "../../../platform/auth/types/unauthorizedResult";
import type { DefaultLastN } from "hoverate/shared/clientSettings/defaultLastN";

export interface ClientSettingsResponse {
  clientId: string;
  defaultLastN: DefaultLastN;
}

export interface ClientSettingsErrorResponse {
  error: string;
}

export interface ClientSettingsSuccessHttpResult {
  status: 200;
  body: ClientSettingsResponse;
}

export interface ClientSettingsErrorHttpResult {
  status: 400 | 405;
  body: ClientSettingsErrorResponse;
}

export type ClientSettingsHttpResult =
  | ClientSettingsSuccessHttpResult
  | ClientSettingsErrorHttpResult
  | ForbiddenHttpResult
  | UnauthorizedHttpResult;
