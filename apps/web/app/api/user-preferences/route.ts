import { createSessionApiRouteHandlers } from "@/src/lib/platform/http/sessionApiRoute";
import { handleUserPreferencesRequest } from "@/src/lib/domains/userPreferences/handleUserPreferencesRequest";

const userPreferencesHandlers = createSessionApiRouteHandlers({
  allowMethods: "GET, PATCH, OPTIONS",
  httpMethods: ["GET", "PATCH"],
  handle: async (context) =>
    handleUserPreferencesRequest({
      method: context.request.method,
      bodyText: context.bodyText,
      auth: context.auth,
    }),
});

export const OPTIONS = userPreferencesHandlers.OPTIONS;
export const GET = userPreferencesHandlers.GET;
export const PATCH = userPreferencesHandlers.PATCH;