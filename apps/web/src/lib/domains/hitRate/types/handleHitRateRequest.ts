import type { RequireAuthSuccess } from "../../../platform/auth/session/types/requireAuth";

export interface HandleHitRateRequestProps {
  searchParams: URLSearchParams;
  auth: RequireAuthSuccess;
}
