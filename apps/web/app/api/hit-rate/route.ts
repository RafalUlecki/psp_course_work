import {
  guardExtensionApiAccess,
  isGuardExtensionApiAccessOk,
} from "@/src/lib/auth/requireExtensionClient";
import {
  PROPHOVER_EXTENSION_KEY_HEADER,
  PROPHOVER_EXTENSION_ORIGIN_HEADER,
} from "@/src/lib/auth/types/requireExtensionClient";
import { handleHitRateRequest } from "@/src/lib/hitRate/handleHitRateRequest";
import {
  logShownPrediction,
  shouldLogHitRatePrediction,
} from "@/src/lib/predictionLog/logShownPrediction";
import { withRateLimit } from "@/src/lib/rateLimit";

const hitRateCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": `Authorization, ${PROPHOVER_EXTENSION_KEY_HEADER}, ${PROPHOVER_EXTENSION_ORIGIN_HEADER}`,
};

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: hitRateCorsHeaders });

export const GET = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: hitRateCorsHeaders,
    handler: async () => {
  const url = new URL(request.url);
  const auth = await guardExtensionApiAccess({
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
      headers: hitRateCorsHeaders,
    });
  }

  const result = await handleHitRateRequest({
    searchParams: url.searchParams,
    auth,
  });

  if (
    result.status === 200 &&
    result.body.n > 0 &&
    !auth.skipped &&
    shouldLogHitRatePrediction(url.searchParams)
  ) {
    void logShownPrediction({
      userId: auth.userId,
      body: result.body,
      shownAt: new Date(),
    });
  }

  return Response.json(result.body, {
    status: result.status,
    headers: hitRateCorsHeaders,
  });
    },
  });
