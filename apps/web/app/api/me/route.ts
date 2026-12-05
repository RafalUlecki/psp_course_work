import {
  guardExtensionApiAccess,
  isGuardExtensionApiAccessOk,
} from "@/src/lib/auth/requireExtensionClient";
import {
  PROPHOVER_EXTENSION_KEY_HEADER,
  PROPHOVER_EXTENSION_ORIGIN_HEADER,
} from "@/src/lib/auth/types/requireExtensionClient";
import { handleMeRequest } from "@/src/lib/me/handleMeRequest";
import { withRateLimit } from "@/src/lib/rateLimit";

const meCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": `Authorization, ${PROPHOVER_EXTENSION_KEY_HEADER}, ${PROPHOVER_EXTENSION_ORIGIN_HEADER}`,
};

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: meCorsHeaders });

export const GET = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: meCorsHeaders,
    handler: async () => {
      const url = new URL(request.url);
      const auth = await guardExtensionApiAccess({
        authorizationHeader: request.headers.get("authorization"),
        prophoverKeyHeader: request.headers.get(PROPHOVER_EXTENSION_KEY_HEADER),
        originHeader: request.headers.get("origin"),
        extensionOriginHeader: request.headers.get(
          PROPHOVER_EXTENSION_ORIGIN_HEADER,
        ),
        now: new Date(),
        method: request.method,
        pathname: url.pathname,
      });

      if (!isGuardExtensionApiAccessOk(auth)) {
        return Response.json(auth.body, {
          status: auth.status,
          headers: meCorsHeaders,
        });
      }

      if (auth.skipped) {
        return Response.json(
          { error: "unauthorized" },
          { status: 401, headers: meCorsHeaders },
        );
      }

      const result = await handleMeRequest({ auth });

      return Response.json(result.body, {
        status: result.status,
        headers: meCorsHeaders,
      });
    },
  });