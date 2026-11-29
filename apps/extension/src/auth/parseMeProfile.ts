import type { MeProfile } from "./types/meProfile";
import type { UserRole } from "./types/userRole";

const isUserRole = (value: string): value is UserRole =>
  value === "admin" || value === "member";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const parseMeProfile = (body: unknown): MeProfile | null => {
  if (!isRecord(body)) {
    return null;
  }

  if (typeof body.email !== "string" || body.email.length === 0) {
    return null;
  }

  if (typeof body.clientId !== "string" || body.clientId.length === 0) {
    return null;
  }

  if (typeof body.role !== "string" || !isUserRole(body.role)) {
    return null;
  }

  return {
    email: body.email,
    clientId: body.clientId,
    role: body.role,
  };
};