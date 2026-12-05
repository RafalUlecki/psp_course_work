import type { UserRole } from "hoverate/shared/auth/userRole";

export interface AuthSession {
  userId: string;
  clientId: string;
  role: UserRole;
}
