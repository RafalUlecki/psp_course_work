import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "@/src/lib/platform/auth/session/requireAuthenticatedSession";
import { createExtensionApiRouteHandlers } from "@/src/lib/platform/http/extensionApiRoute";
import { handleMeRequest } from "@/src/lib/domains/me/handleMeRequest";

const meHandlers = createExtensionApiRouteHandlers({
  allowMethods: "GET, OPTIONS",
  httpMethods: ["GET"],
  handle: async (context) => {
    const session = requireAuthenticatedSession(context.auth);

    if (!isRequireAuthenticatedSessionOk(session)) {
      return session;
    }

    return handleMeRequest({ auth: session });
  },
});

export const OPTIONS = meHandlers.OPTIONS;
export const GET = meHandlers.GET;