import type { ResolveAuthHandoffResult } from "@/src/lib/web/auth/resolveAuthHandoff";

export const shouldShowExtensionHandoffNote = (
  result: ResolveAuthHandoffResult,
): boolean => {
  if (!result.attempted) {
    return false;
  }

  if (result.handoff === null) {
    return true;
  }

  return !result.handoff.ok;
};