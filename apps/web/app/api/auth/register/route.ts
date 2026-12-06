import { handleRegisterRequest } from "@/src/lib/platform/auth/handlers/handleRegisterRequest";
import { withRateLimit } from "@/src/lib/platform/rateLimit/rateLimit";

const registerCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: registerCorsHeaders });

export const POST = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: registerCorsHeaders,
    handler: async () => {
      const result = await handleRegisterRequest({
        bodyText: await request.text(),
        now: new Date(),
      });

      return Response.json(result.body, {
        status: result.status,
        headers: registerCorsHeaders,
      });
    },
  });