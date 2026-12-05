import { USER_ROLE_ADMIN } from "psp_course_work/shared/auth/userRole";

import type { RequireAuthSuccess } from "./types/requireAuth";

export const isAdminAuth = (auth: RequireAuthSuccess): boolean =>
  !auth.skipped && auth.role === USER_ROLE_ADMIN;