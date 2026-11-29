import type { UserRole } from "./userRole";

export interface MeProfile {
  email: string;
  clientId: string;
  role: UserRole;
}