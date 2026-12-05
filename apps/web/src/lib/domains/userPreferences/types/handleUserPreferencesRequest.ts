import type { RequireAuthSuccess } from "../../../platform/auth/types/requireAuth";

export interface HandleUserPreferencesRequestProps {
  method: string;
  bodyText: string;
  auth: RequireAuthSuccess;
}