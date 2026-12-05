import type { UserRole } from "psp_course_work/shared/auth/userRole";

export interface MeProfile {
  email: string;
  clientId: string;
  role: UserRole;
}