import { handleRefreshRequest } from "@/src/lib/auth/handleRefreshRequest";
import { PROPHOVER_EXTENSION_KEY_HEADER } from "@/src/lib/auth/types/requireExtensionClient";
import { withRateLimit } from "@/src/lib/rateLimit";

const refreshCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": `Content-Type, ${PROPHOVER_EXTENSION_KEY_HEADER}`,
};

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: refreshCorsHeaders });

export const POST = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: refreshCorsHeaders,
    handler: async () => {
      const result = await handleRefreshRequest({
        bodyText: await request.text(),
        now: new Date(),
      });

      return Response.json(result.body, {
        status: result.status,
        headers: refreshCorsHeaders,
      });
    },
  });