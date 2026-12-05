import type { UserRole } from "hoverate/shared/auth/userRole";

export interface MeProfile {
  email: string;
  clientId: string;
  role: UserRole;
}