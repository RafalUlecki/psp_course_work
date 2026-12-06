import {
  HOVERATE_EXTENSION_KEY_HEADER,
  HOVERATE_EXTENSION_ORIGIN_HEADER,
} from "@/src/lib/platform/auth/extension/types/requireExtensionClient";
import { createExtensionApiRouteHandlers } from "@/src/lib/platform/http/extensionApiRoute";
import { guardWatchlistApiAccess } from "@/src/lib/domains/watchlist/guardWatchlistApiAccess";
import { handleWatchlistRequest } from "@/src/lib/domains/watchlist/handleWatchlistRequest";

const watchlistHandlers = createExtensionApiRouteHandlers({
  allowMethods: "GET, POST, DELETE, OPTIONS",
  includeContentType: true,
  httpMethods: ["GET", "POST", "DELETE"],
  guard: (request, url) =>
    guardWatchlistApiAccess({
      authorizationHeader: request.headers.get("authorization"),
      hoverateKeyHeader: request.headers.get(HOVERATE_EXTENSION_KEY_HEADER),
      originHeader: request.headers.get("origin"),
      extensionOriginHeader: request.headers.get(
        HOVERATE_EXTENSION_ORIGIN_HEADER,
      ),
      now: new Date(),
      method: request.method,
      pathname: url.pathname,
    }),
  handle: async (context) =>
    handleWatchlistRequest({
      method: context.request.method,
      headers: context.request.headers,
      searchParams: context.url.searchParams,
      bodyText: context.bodyText,
      auth: context.auth,
    }),
});

export const OPTIONS = watchlistHandlers.OPTIONS;
export const GET = watchlistHandlers.GET;
export const POST = watchlistHandlers.POST;
export const DELETE = watchlistHandlers.DELETE;