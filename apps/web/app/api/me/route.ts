import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "@/src/lib/auth/requireAuthenticatedSession";
import { createExtensionApiRouteHandlers } from "@/src/lib/http/extensionApiRoute";
import { handleMeRequest } from "@/src/lib/me/handleMeRequest";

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