import type { RequireAuthSuccess } from "../../../platform/auth/types/requireAuth";

export interface HandleHitRateRequestProps {
  searchParams: URLSearchParams;
  auth: RequireAuthSuccess;
}
