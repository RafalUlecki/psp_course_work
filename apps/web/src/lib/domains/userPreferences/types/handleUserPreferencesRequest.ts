import type { RequireAuthSuccess } from "../../auth/types/requireAuth";

export interface HandleUserPreferencesRequestProps {
  method: string;
  bodyText: string;
  auth: RequireAuthSuccess;
}