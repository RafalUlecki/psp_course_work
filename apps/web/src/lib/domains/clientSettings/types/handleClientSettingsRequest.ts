import type { RequireAuthSuccess } from "../../../platform/auth/types/requireAuth";

export interface HandleClientSettingsRequestProps {
  method: string;
  searchParams: URLSearchParams;
  bodyText: string;
  auth: RequireAuthSuccess;
}
