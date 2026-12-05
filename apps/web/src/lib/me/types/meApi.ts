import type { UserRole } from "@/src/lib/auth/types/userRole";

export interface MeResponseBody {
  email: string;
  clientId: string;
  role: UserRole;
}

export type MeHttpResult =
  | { status: 200; body: MeResponseBody }
  | { status: 401; body: { error: string } }
  | { status: 404; body: { error: string } };