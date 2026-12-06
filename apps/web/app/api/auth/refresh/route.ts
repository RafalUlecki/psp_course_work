import { handleRefreshRequest } from "@/src/lib/platform/auth/handlers/handleRefreshRequest";
import { HOVERATE_EXTENSION_KEY_HEADER } from "@/src/lib/platform/auth/extension/types/requireExtensionClient";
import { withRateLimit } from "@/src/lib/platform/rateLimit/rateLimit";

const refreshCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": `Content-Type, ${HOVERATE_EXTENSION_KEY_HEADER}`,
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