import { isGuardExtensionApiAccessOk } from "@/src/lib/auth/requireExtensionClient";
import { guardWatchlistApiAccess } from "@/src/lib/watchlist/guardWatchlistApiAccess";
import {
  PROPHOVER_EXTENSION_KEY_HEADER,
  PROPHOVER_EXTENSION_ORIGIN_HEADER,
} from "@/src/lib/auth/types/requireExtensionClient";
import { withRateLimit } from "@/src/lib/rateLimit";
import { handleWatchlistRequest } from "@/src/lib/watchlist/handleWatchlistRequest";

const watchlistCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": `Authorization, Content-Type, ${PROPHOVER_EXTENSION_KEY_HEADER}, ${PROPHOVER_EXTENSION_ORIGIN_HEADER}`,
};

const jsonResult = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: watchlistCorsHeaders,
    handler: async () => {
  const url = new URL(request.url);
  const auth = await guardWatchlistApiAccess({
    authorizationHeader: request.headers.get("authorization"),
    prophoverKeyHeader: request.headers.get(PROPHOVER_EXTENSION_KEY_HEADER),
    originHeader: request.headers.get("origin"),
    extensionOriginHeader: request.headers.get(PROPHOVER_EXTENSION_ORIGIN_HEADER),
    now: new Date(),
    method: request.method,
    pathname: url.pathname,
  });

  if (!isGuardExtensionApiAccessOk(auth)) {
    return Response.json(auth.body, {
      status: auth.status,
      headers: watchlistCorsHeaders,
    });
  }

  const result = await handleWatchlistRequest({
    method: request.method,
    headers: request.headers,
    searchParams: url.searchParams,
    bodyText: await request.text(),
    auth,
  });

  return Response.json(result.body, {
    status: result.status,
    headers: watchlistCorsHeaders,
  });
    },
  });

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: watchlistCorsHeaders });

export const GET = async (request: Request): Promise<Response> =>
  jsonResult(request);

export const POST = async (request: Request): Promise<Response> =>
  jsonResult(request);

export const DELETE = async (request: Request): Promise<Response> =>
  jsonResult(request);