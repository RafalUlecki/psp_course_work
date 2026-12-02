import { handleAccuracyRequest } from "@/src/lib/accuracy/handleAccuracyRequest";
import { withRateLimit } from "@/src/lib/rateLimit";

export const GET = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    handler: async () => {
      const url = new URL(request.url);
      const result = await handleAccuracyRequest({
        searchParams: url.searchParams,
      });

      return Response.json(result.body, { status: result.status });
    },
  });