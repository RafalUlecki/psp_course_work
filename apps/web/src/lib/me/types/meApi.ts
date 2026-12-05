import type { UserRole } from "psp_course_work/shared/auth/userRole";

export interface MeResponseBody {
  email: string;
  clientId: string;
  role: UserRole;
}

export type MeHttpResult =
  | { status: 200; body: MeResponseBody }
  | { status: 401; body: { error: string } }
  | { status: 404; body: { error: string } };