import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "@/src/lib/auth/requireAuthenticatedSession";
import { handleAuthRevokeRequest } from "@/src/lib/auth/handleAuthRevokeRequest";
import { createExtensionApiRouteHandlers } from "@/src/lib/http/extensionApiRoute";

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