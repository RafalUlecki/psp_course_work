import type { UserRole } from "psp_course_work/shared/auth/userRole";

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  clientId: string;
  role: UserRole;
}

export interface UserPublicRecord {
  id: string;
  email: string;
  role: UserRole;
}

export interface UserStore {
  insert: (record: UserRecord) => Promise<UserRecord>;
  findById: (id: string) => Promise<UserRecord | null>;
  findByEmail: (email: string) => Promise<UserRecord | null>;
  listByClientId: (clientId: string) => Promise<UserPublicRecord[]>;
}
