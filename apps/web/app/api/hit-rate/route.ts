import { isRequireAuthOk, requireAuth } from "@/src/lib/auth/requireAuth";
import { handleHitRateRequest } from "@/src/lib/hitRate/handleHitRateRequest";
import { withRateLimit } from "@/src/lib/rateLimit";

const hitRateCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization",
};

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: hitRateCorsHeaders });

export const GET = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: hitRateCorsHeaders,
    handler: async () => {
  const url = new URL(request.url);
  const auth = await requireAuth({
    authorizationHeader: request.headers.get("authorization"),
    now: new Date(),
    method: request.method,
    pathname: url.pathname,
  });

  if (!isRequireAuthOk(auth)) {
    return Response.json(auth.body, {
      status: auth.status,
      headers: hitRateCorsHeaders,
    });
  }

  const result = await handleHitRateRequest({
    searchParams: url.searchParams,
    auth,
  });

  return Response.json(result.body, {
    status: result.status,
    headers: hitRateCorsHeaders,
  });
    },
  });
