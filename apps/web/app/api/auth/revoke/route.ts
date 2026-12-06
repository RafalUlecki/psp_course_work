import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "@/src/lib/platform/auth/session/requireAuthenticatedSession";
import { handleAuthRevokeRequest } from "@/src/lib/platform/auth/handlers/handleAuthRevokeRequest";
import { createExtensionApiRouteHandlers } from "@/src/lib/platform/http/extensionApiRoute";

const revokeHandlers = createExtensionApiRouteHandlers({
  allowMethods: "POST, OPTIONS",
  includeContentType: true,
  httpMethods: ["POST"],
  handle: async (context) => {
    const session = requireAuthenticatedSession(context.auth);

    if (!isRequireAuthenticatedSessionOk(session)) {
      return session;
    }

    return handleAuthRevokeRequest({
      auth: session,
      now: new Date(),
    });
  },
});

export const OPTIONS = revokeHandlers.OPTIONS;
export const POST = revokeHandlers.POST;