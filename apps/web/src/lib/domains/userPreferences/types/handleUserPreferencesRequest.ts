import type { RequireAuthSuccess } from "../../../platform/auth/session/types/requireAuth";

export interface HandleUserPreferencesRequestProps {
  method: string;
  bodyText: string;
  auth: RequireAuthSuccess;
}