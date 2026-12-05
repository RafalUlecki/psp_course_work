import { handleAuthRevokeRequest } from "@/src/lib/auth/handleAuthRevokeRequest";
import {
  guardExtensionApiAccess,
  isGuardExtensionApiAccessOk,
} from "@/src/lib/auth/requireExtensionClient";
import {
  PROPHOVER_EXTENSION_KEY_HEADER,
  PROPHOVER_EXTENSION_ORIGIN_HEADER,
} from "@/src/lib/auth/types/requireExtensionClient";
import { withRateLimit } from "@/src/lib/rateLimit";

const revokeCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": `Authorization, Content-Type, ${PROPHOVER_EXTENSION_KEY_HEADER}, ${PROPHOVER_EXTENSION_ORIGIN_HEADER}`,
};

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: revokeCorsHeaders });

export const POST = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: revokeCorsHeaders,
    handler: async () => {
  const auth = await guardExtensionApiAccess({
    authorizationHeader: request.headers.get("authorization"),
    prophoverKeyHeader: request.headers.get(PROPHOVER_EXTENSION_KEY_HEADER),
    originHeader: request.headers.get("origin"),
    extensionOriginHeader: request.headers.get(PROPHOVER_EXTENSION_ORIGIN_HEADER),
    now: new Date(),
    method: request.method,
    pathname: new URL(request.url).pathname,
  });

  if (!isGuardExtensionApiAccessOk(auth)) {
    return Response.json(auth.body, {
      status: auth.status,
      headers: revokeCorsHeaders,
    });
  }

  const result = await handleAuthRevokeRequest({
    auth,
    now: new Date(),
  });

  return Response.json(result.body, {
    status: result.status,
    headers: revokeCorsHeaders,
  });
    },
  });