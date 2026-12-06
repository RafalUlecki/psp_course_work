import { USER_ROLE_ADMIN } from "hoverate/shared/auth/userRole";

import type { RequireAuthSuccess } from "../session/types/requireAuth";

export const isAdminAuth = (auth: RequireAuthSuccess): boolean =>
  !auth.skipped && auth.role === USER_ROLE_ADMIN;