import { isUserRole } from "hoverate/shared/auth/userRole";

import type { MeProfile } from "./types/meProfile";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const parseMeProfile = (body: unknown): MeProfile | null => {
  if (!isRecord(body)) {
    return null;
  }

  if (typeof body.email !== "string" || body.email.length === 0) {
    return null;
  }

  if (typeof body.role !== "string" || !isUserRole(body.role)) {
    return null;
  }

  return {
    email: body.email,
    role: body.role,
  };
};