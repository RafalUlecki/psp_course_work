import { handleClientSettingsRequest } from "@/src/lib/domains/clientSettings/handleClientSettingsRequest";
import { createSessionApiRouteHandlers } from "@/src/lib/platform/http/sessionApiRoute";

const clientSettingsHandlers = createSessionApiRouteHandlers({
  allowMethods: "GET, PATCH, OPTIONS",
  httpMethods: ["GET", "PATCH"],
  handle: async (context) =>
    handleClientSettingsRequest({
      method: context.request.method,
      searchParams: context.url.searchParams,
      bodyText: context.bodyText,
      auth: context.auth,
    }),
});

export const OPTIONS = clientSettingsHandlers.OPTIONS;
export const GET = clientSettingsHandlers.GET;
export const PATCH = clientSettingsHandlers.PATCH;