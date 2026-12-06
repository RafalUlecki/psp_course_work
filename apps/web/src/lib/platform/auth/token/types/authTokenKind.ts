import type {
  AUTH_TOKEN_KIND_ACCESS,
  AUTH_TOKEN_KIND_REFRESH,
} from "../../constants";

export type AuthTokenKind =
  | typeof AUTH_TOKEN_KIND_ACCESS
  | typeof AUTH_TOKEN_KIND_REFRESH;