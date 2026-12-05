import {
  USER_ROLE_ADMIN,
  USER_ROLE_MEMBER,
} from "hoverate/shared/auth/userRole";

import type { UserRole } from "hoverate/shared/auth/userRole";

export interface DevUserSeed {
  id: string;
  email: string;
  password: string;
  role: UserRole;
}

export const DEV_USERS: readonly DevUserSeed[] = [
  {
    id: "dev-admin-a",
    email: "admin-a@hoverate.local",
    password: "password-admin-a",
    role: USER_ROLE_ADMIN,
  },
  {
    id: "dev-member-a",
    email: "member-a@hoverate.local",
    password: "password-member-a",
    role: USER_ROLE_MEMBER,
  },
  {
    id: "dev-admin-b",
    email: "admin-b@hoverate.local",
    password: "password-admin-b",
    role: USER_ROLE_ADMIN,
  },
  {
    id: "dev-member-b",
    email: "member-b@hoverate.local",
    password: "password-member-b",
    role: USER_ROLE_MEMBER,
  },
];