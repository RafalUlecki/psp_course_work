import type { UserRole } from "hoverate/shared/auth/userRole";

export interface AuthSession {
  userId: string;
  role: UserRole;
}