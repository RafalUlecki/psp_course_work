import type { UserRole } from "psp_course_work/shared/auth/userRole";

export interface AuthSession {
  userId: string;
  clientId: string;
  role: UserRole;
}
